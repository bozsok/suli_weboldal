<?php
/**
 * Hírek API végpont (api/news.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 *
 * Tanévenkénti JSON fájlokat kezel: data/news/<tanév>.json
 * Képeket tanévenkénti mappába ment: assets/images/uploads/<tanév>/
 */

header('Content-Type: application/json; charset=utf-8');

$rootDir = dirname(__DIR__);
$configFile = $rootDir . '/data/config.json';

if (!file_exists($configFile)) {
    http_response_code(500);
    echo json_encode(['error' => 'A konfigurációs fájl nem található.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$config = json_decode(file_get_contents($configFile), true);
$activeYear = $config['activeSchoolYear'] ?? '2026-2027';

// Tanév paraméter ellenőrzése (csak YYYY-YYYY formátum engedélyezett)
$requestedYear = $_GET['year'] ?? $activeYear;
if (!preg_match('/^\d{4}-\d{4}$/', $requestedYear)) {
    $requestedYear = $activeYear;
}

$newsDir = $rootDir . '/data/news';
if (!is_dir($newsDir)) {
    mkdir($newsDir, 0755, true);
}

$newsFile = $newsDir . '/' . $requestedYear . '.json';
if (!file_exists($newsFile)) {
    file_put_contents($newsFile, json_encode([], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

function sortNewsByDateDesc(array $list): array {
    usort($list, function ($a, $b) {
        $dateA = $a['publishDate'] ?? '';
        $dateB = $b['publishDate'] ?? '';
        if ($dateA !== $dateB) {
            return strcmp($dateB, $dateA);
        }
        $createdA = $a['createdAt'] ?? '';
        $createdB = $b['createdAt'] ?? '';
        return strcmp($createdB, $createdA);
    });
    return array_values($list);
}

function readNewsList(string $path): array {
    $raw = file_get_contents($path);
    $data = json_decode($raw, true);
    return is_array($data) ? sortNewsByDateDesc($data) : [];
}

function saveNewsList(string $path, array $list): bool {
    $sorted = sortNewsByDateDesc($list);
    return file_put_contents(
        $path,
        json_encode($sorted, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
    ) !== false;
}

function saveBase64Image(string $dataUrl, string $rootDir, string $year): ?string {
    if (!preg_match('/^data:image\/(jpeg|png|webp);base64,(.+)$/', $dataUrl, $matches)) {
        return null;
    }
    $ext = $matches[1] === 'jpeg' ? 'jpg' : $matches[1];
    $binary = base64_decode($matches[2]);
    if ($binary === false || strlen($binary) > 5 * 1024 * 1024) {
        return null;
    }

    $uploadDir = $rootDir . '/assets/images/uploads/' . $year;
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    $filename = date('Y-m-d_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    $fullPath = $uploadDir . '/' . $filename;
    if (file_put_contents($fullPath, $binary) === false) {
        return null;
    }

    return 'assets/images/uploads/' . $year . '/' . $filename;
}

function saveBase64Pdf(string $dataUrl, string $rootDir, string $year): ?string {
    if (!preg_match('/^data:application\/pdf;base64,(.+)$/', $dataUrl, $matches)) {
        return null;
    }
    $binary = base64_decode($matches[1]);
    if ($binary === false || strlen($binary) > 15 * 1024 * 1024) {
        return null;
    }

    $uploadDir = $rootDir . '/assets/docs/' . $year;
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    $filename = 'doc_' . date('Y-m-d_His') . '_' . bin2hex(random_bytes(4)) . '.pdf';
    $fullPath = $uploadDir . '/' . $filename;
    if (file_put_contents($fullPath, $binary) === false) {
        return null;
    }

    return 'assets/docs/' . $year . '/' . $filename;
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $list = readNewsList($newsFile);
    echo json_encode([
        'schoolYear' => $requestedYear,
        'config' => $config,
        'news' => $list
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if ($method === 'POST') {
    $payload = json_decode(file_get_contents('php://input'), true);
    if (!is_array($payload)) {
        http_response_code(400);
        echo json_encode(['error' => 'Érvénytelen kérés formátum.'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $action = $payload['action'] ?? 'save';
    $list = readNewsList($newsFile);

    if ($action === 'delete') {
        $id = $payload['id'] ?? '';
        $list = array_filter($list, fn($item) => ($item['id'] ?? '') !== $id);
        saveNewsList($newsFile, $list);
        echo json_encode(['ok' => true, 'news' => array_values($list)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'toggle_status') {
        $id = $payload['id'] ?? '';
        foreach ($list as &$item) {
            if (($item['id'] ?? '') === $id) {
                $item['status'] = ($item['status'] ?? 'pending') === 'published' ? 'pending' : 'published';
                break;
            }
        }
        unset($item);
        saveNewsList($newsFile, $list);
        echo json_encode(['ok' => true, 'news' => array_values($list)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    // Létrehozás vagy szerkesztés
    $itemData = $payload['item'] ?? [];
    $status = ($itemData['status'] ?? 'published') === 'pending' ? 'pending' : 'published';
    $title = trim($itemData['title'] ?? '');
    $summary = trim($itemData['summary'] ?? '');

    if ($status === 'published' && ($title === '' || $summary === '')) {
        http_response_code(422);
        echo json_encode(['error' => 'Közzétételhez a hír címe és rövid bevezetője kötelező.'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($title === '') {
        $title = 'Névtelen piszkozat';
    }

    $imageValue = trim($itemData['image'] ?? '');
    if (str_starts_with($imageValue, 'data:image/')) {
        $savedPath = saveBase64Image($imageValue, $rootDir, $requestedYear);
        if ($savedPath !== null) {
            $imageValue = $savedPath;
        }
    }

    $imageLinkValue = trim($itemData['imageLink'] ?? '');
    if (str_starts_with($imageLinkValue, 'data:application/pdf;base64,')) {
        $savedPdf = saveBase64Pdf($imageLinkValue, $rootDir, $requestedYear);
        if ($savedPdf !== null) {
            $imageLinkValue = $savedPdf;
        } else {
            $imageLinkValue = '';
        }
    }

    $rawGallery = $itemData['gallery'] ?? [];
    $gallery = [];
    if (is_array($rawGallery)) {
        foreach ($rawGallery as $gImg) {
            $gVal = trim((string)$gImg);
            if ($gVal === '') continue;
            if (str_starts_with($gVal, 'data:image/')) {
                $savedPath = saveBase64Image($gVal, $rootDir, $requestedYear);
                if ($savedPath !== null) {
                    $gallery[] = $savedPath;
                }
            } else {
                $gallery[] = $gVal;
            }
        }
    }

    $rawAttachments = $itemData['attachments'] ?? [];
    $attachments = [];
    if (is_array($rawAttachments)) {
        foreach ($rawAttachments as $att) {
            if (!is_array($att)) continue;
            $attLabel = trim((string)($att['label'] ?? ''));
            $attUrl = trim((string)($att['url'] ?? ''));
            if ($attLabel === '' || $attUrl === '') continue;
            if (str_starts_with($attUrl, 'data:application/pdf;base64,')) {
                $savedPdf = saveBase64Pdf($attUrl, $rootDir, $requestedYear);
                if ($savedPdf === null) continue;
                $attUrl = $savedPdf;
            }
            $attMode = ($att['mode'] ?? 'open') === 'download' ? 'download' : 'open';
            $isPdf = (bool)($att['isPdf'] ?? str_ends_with(strtolower($attUrl), '.pdf'));
            $attachments[] = [
                'label' => $attLabel,
                'url' => $attUrl,
                'mode' => $attMode,
                'isPdf' => $isPdf
            ];
        }
    }

    $allowedTemplates = ['A', 'B', 'C', 'D', 'E'];
    $template = in_array($itemData['template'] ?? 'A', $allowedTemplates, true) ? $itemData['template'] : 'A';

    $allowedAccents = ['primary', 'secondary', 'tertiary', 'alert', 'warning', 'creative'];
    $accent = in_array($itemData['accent'] ?? 'primary', $allowedAccents, true) ? $itemData['accent'] : 'primary';

    $id = trim($itemData['id'] ?? '');
    $record = [
        'id' => $id !== '' ? $id : ('news-' . date('YmdHis') . '-' . bin2hex(random_bytes(2))),
        'template' => $template,
        'title' => $title,
        'author' => trim($itemData['author'] ?? 'Iskolavezetőség'),
        'category' => trim($itemData['category'] ?? 'Iskolai esemény'),
        'avatarIcon' => trim($itemData['avatarIcon'] ?? 'school'),
        'accent' => $accent,
        'image' => $imageValue,
        'imageLink' => $imageLinkValue,
        'gallery' => $gallery,
        'attachments' => $attachments,
        'summary' => $summary,
        'details' => trim($itemData['details'] ?? ''),
        'publishDate' => trim($itemData['publishDate'] ?? date('Y-m-d')),
        'status' => $status,
        'createdAt' => $itemData['createdAt'] ?? date('c')
    ];

    $updated = false;
    foreach ($list as &$existing) {
        if (($existing['id'] ?? '') === $record['id']) {
            $existing = $record;
            $updated = true;
            break;
        }
    }
    unset($existing);

    if (!$updated) {
        array_unshift($list, $record);
    }

    saveNewsList($newsFile, $list);
    echo json_encode(['ok' => true, 'item' => $record, 'news' => sortNewsByDateDesc($list)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Nem támogatott HTTP metódus.'], JSON_UNESCAPED_UNICODE);
