<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

$user = requireAuthenticatedUser();
$pdo = getDbConnection();
$orgId = $user['organization_id'];
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->prepare(
        'SELECT id, invoice_type, invoice_number, issue_date, issuer_name, receiver_name,
                tax_base, vat_rate, irpf_rate, raw_extraction_data
         FROM invoices
         WHERE organization_id = ?
         ORDER BY issue_date DESC, created_at DESC'
    );
    $stmt->execute([$orgId]);
    $rows = $stmt->fetchAll();

    $invoices = array_map(static function (array $r): array {
        $raw = [];
        if (!empty($r['raw_extraction_data'])) {
            $decoded = json_decode((string)$r['raw_extraction_data'], true);
            if (is_array($decoded)) {
                $raw = $decoded;
            }
        }
        $entity = $r['invoice_type'] === 'INGRESO' ? $r['receiver_name'] : $r['issuer_name'];
        return [
            'id'       => $r['id'],
            'type'     => $r['invoice_type'],
            'number'   => $r['invoice_number'],
            'date'     => $r['issue_date'],
            'entity'   => $entity,
            'concept'  => $raw['concept'] ?? 'Servicios profesionales',
            'base'     => (float)$r['tax_base'],
            'vatRate'  => (float)$r['vat_rate'],
            'irpfRate' => (float)$r['irpf_rate'],
        ];
    }, $rows);

    sendJson(200, ['ok' => true, 'invoices' => $invoices]);
}

if ($user['role'] === 'employee' || $user['role'] === 'auditor' || $user['role'] === 'user') {
    sendJson(403, ['ok' => false, 'message' => 'Tu rol es de solo lectura.']);
}

if ($method === 'POST') {
    $body = getJsonBody();
    $id       = trim((string)($body['id'] ?? ''));
    $type     = ($body['type'] ?? 'INGRESO') === 'GASTO' ? 'GASTO' : 'INGRESO';
    $number   = trim((string)($body['number'] ?? ''));
    $date     = trim((string)($body['date'] ?? date('Y-m-d')));
    $entity   = trim((string)($body['entity'] ?? ''));
    $concept  = trim((string)($body['concept'] ?? 'Servicios profesionales'));
    $base     = max(0.0, round((float)($body['base'] ?? 0), 2));
    $vatRate  = (float)($body['vatRate'] ?? 21);
    $irpfRate = (float)($body['irpfRate'] ?? 0);

    if (!in_array($vatRate, [0.0, 4.0, 10.0, 21.0], true)) {
        $vatRate = 21.0;
    }
    if (!in_array($irpfRate, [0.0, 7.0, 15.0, 19.0], true)) {
        $irpfRate = 0.0;
    }
    if ($number === '' || $entity === '') {
        sendJson(400, ['ok' => false, 'message' => 'Número de factura y cliente/proveedor son obligatorios.']);
    }

    $vatAmount  = round($base * ($vatRate / 100), 2);
    $irpfAmount = round($base * ($irpfRate / 100), 2);
    $total      = $type === 'INGRESO'
        ? round($base + $vatAmount - $irpfAmount, 2)
        : round($base + $vatAmount, 2);

    $issuerName    = $type === 'INGRESO' ? $user['fiscal_name'] : $entity;
    $issuerTaxId   = $type === 'INGRESO' ? 'ORG-ACTUAL' : 'EXTERNO';
    $receiverName  = $type === 'INGRESO' ? $entity : $user['fiscal_name'];
    $receiverTaxId = $type === 'INGRESO' ? 'EXTERNO' : 'ORG-ACTUAL';

    $rawJson = json_encode(['concept' => $concept], JSON_UNESCAPED_UNICODE);

    if ($id !== '') {
        $stmt = $pdo->prepare(
            'UPDATE invoices
             SET invoice_type = ?, invoice_number = ?, issue_date = ?,
                 issuer_name = ?, issuer_tax_id = ?, receiver_name = ?, receiver_tax_id = ?,
                 tax_base = ?, vat_rate = ?, vat_amount = ?, irpf_rate = ?, irpf_amount = ?, total_amount = ?,
                 raw_extraction_data = ?
             WHERE id = ? AND organization_id = ?'
        );
        $stmt->execute([
            $type, $number, $date,
            $issuerName, $issuerTaxId, $receiverName, $receiverTaxId,
            $base, $vatRate, $vatAmount, $irpfRate, $irpfAmount, $total,
            $rawJson, $id, $orgId,
        ]);
        logAuditEvent($pdo, $orgId, $user['id'], 'INVOICE_MODIFIED', ['invoice_number' => $number]);
        sendJson(200, ['ok' => true, 'id' => $id]);
    }

    $newId = generateUuidV4();
    $stmt = $pdo->prepare(
        'INSERT INTO invoices (
            id, organization_id, invoice_type, invoice_number, issue_date,
            issuer_name, issuer_tax_id, receiver_name, receiver_tax_id,
            tax_base, vat_rate, vat_amount, irpf_rate, irpf_amount, total_amount,
            ai_confidence_score, ai_model_used, raw_extraction_data
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 100.00, ?, ?)'
    );
    $stmt->execute([
        $newId, $orgId, $type, $number, $date,
        $issuerName, $issuerTaxId, $receiverName, $receiverTaxId,
        $base, $vatRate, $vatAmount, $irpfRate, $irpfAmount, $total,
        'manual-web', $rawJson,
    ]);
    logAuditEvent($pdo, $orgId, $user['id'], 'INVOICE_CREATED', ['invoice_number' => $number]);
    sendJson(201, ['ok' => true, 'id' => $newId]);
}

if ($method === 'DELETE') {
    $id = trim((string)($_GET['id'] ?? ''));
    if ($id === '') {
        $body = getJsonBody();
        $id = trim((string)($body['id'] ?? ''));
    }
    if ($id === '') {
        sendJson(400, ['ok' => false, 'message' => 'Falta el ID de la factura.']);
    }

    $stmt = $pdo->prepare('DELETE FROM invoices WHERE id = ? AND organization_id = ?');
    $stmt->execute([$id, $orgId]);
    logAuditEvent($pdo, $orgId, $user['id'], 'INVOICE_DELETED', ['invoice_id' => $id]);
    sendJson(200, ['ok' => true]);
}

sendJson(405, ['ok' => false, 'message' => 'Método no soportado.']);

