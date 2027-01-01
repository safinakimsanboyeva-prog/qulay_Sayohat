
<?php

header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Faqat POST so‘rovi qabul qilinadi."
    ]);

    exit;
}

// JSON MA'LUMOTLARNI QABUL QILISH

$input = file_get_contents("php://input");
$data = json_decode($input, true);

if (!is_array($data)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Ma'lumot formati noto‘g‘ri."
    ]);

    exit;
}

// MA'LUMOTLARNI TEKSHIRISH

$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$city = trim($data["city"] ?? "");
$date = trim($data["date"] ?? "");
$message = trim($data["message"] ?? "");

if (
    $name === "" ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    $city === "" ||
    $date === ""
) {
    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Barcha majburiy maydonlarni to‘g‘ri to‘ldiring."
    ]);

    exit;
}

// UZUNLIK VA SANANI TEKSHIRISH

if (
    mb_strlen($name) > 100 ||
    mb_strlen($city) > 100 ||
    mb_strlen($message) > 1000
) {
    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Kiritilgan ma'lumot juda uzun."
    ]);

    exit;
}

$dateObject = DateTime::createFromFormat("!Y-m-d", $date);

if (
    !$dateObject ||
    $dateObject->format("Y-m-d") !== $date ||
    $date < date("Y-m-d")
) {
    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Sayohat sanasi noto‘g‘ri."
    ]);

    exit;
}

// SAQLANADIGAN MA'LUMOT

$booking = [
    "id" => uniqid("trip_"),
    "name" => $name,
    "email" => $email,
    "city" => $city,
    "date" => $date,
    "message" => $message,
    "created_at" => date("Y-m-d H:i:s")
];

// JSON FAYLIGA SAQLASH

$file = __DIR__ . "/bookings.json";

if (!file_exists($file)) {
    file_put_contents($file, "[]");
}

$handle = fopen($file, "c+");

if (!$handle) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Saqlash faylini ochib bo‘lmadi."
    ]);

    exit;
}

if (!flock($handle, LOCK_EX)) {
    fclose($handle);

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Ma'lumotni saqlashda xatolik."
    ]);

    exit;
}

$contents = stream_get_contents($handle);
$bookings = json_decode($contents ?: "[]", true);

if (!is_array($bookings)) {
    flock($handle, LOCK_UN);
    fclose($handle);

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Saqlash fayli formati noto‘g‘ri."
    ]);

    exit;
}

$bookings[] = $booking;

rewind($handle);
ftruncate($handle, 0);

$written = fwrite(
    $handle,
    json_encode($bookings, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
);

fflush($handle);
flock($handle, LOCK_UN);
fclose($handle);

if ($written === false) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Ma'lumotni saqlash amalga oshmadi."
    ]);

    exit;
}

// MUVAFFAQIYATLI JAVOB

echo json_encode([
    "success" => true,
    "message" => "Sayohat rejangiz muvaffaqiyatli saqlandi!"
]);

?>
