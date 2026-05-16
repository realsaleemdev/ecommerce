# End-to-end smoke test for the commerce backend.
# Usage: pwsh ./scripts/smoke-test.ps1
$ErrorActionPreference = "Stop"
$base = "http://localhost:5000/api"
$log = Join-Path $PSScriptRoot "smoke-output.log"
"" | Set-Content $log -Encoding utf8

function Log($msg) {
  $msg | Tee-Object -FilePath $log -Append | Out-Host
}

function Show($title, $obj) {
  Log "`n=== $title ==="
  if ($null -ne $obj) {
    ($obj | ConvertTo-Json -Depth 6 -Compress:$false) | Tee-Object -FilePath $log -Append | Out-Host
  }
}

function Hit($method, $path, $body, $session) {
  $params = @{
    Uri = "$base$path"
    Method = $method
    ContentType = "application/json"
    WebSession = $session
  }
  if ($body) { $params.Body = ($body | ConvertTo-Json -Depth 6) }
  return Invoke-RestMethod @params
}

try {
  # 1. Public endpoints
  $featured = Hit GET "/products/featured" $null $null
  Show "Featured products (count=$($featured.Count))" $featured[0]

  $shoes = Hit GET "/products/category/shoes" $null $null
  Show "Shoes category (count=$($shoes.products.Count))" $shoes.products[0]

  # 2. Login as customer
  $session = $null
  $null = Invoke-WebRequest -Uri "$base/auth/login" -Method Post `
    -Body (@{ email="user@commerce.test"; password="user1234" } | ConvertTo-Json) `
    -ContentType "application/json" -SessionVariable session
  $userProfile = Hit GET "/auth/profile" $null $session
  Show "Logged-in profile" $userProfile

  # 3. Add to cart
  $productId = $shoes.products[0]._id
  $null = Hit POST "/cart" @{ productId = $productId } $session
  $cart = Hit GET "/cart" $null $session
  Show "Cart after add ($($cart.Count) items)" $cart

  # 4. Place order
  $order = Hit POST "/payments/place-order" @{ products = $cart; couponCode = $null } $session
  Show "Order placed" $order

  Log "`nSMOKE TEST PASSED"
} catch {
  Log "`nSMOKE TEST FAILED: $($_.Exception.Message)"
  if ($_.ErrorDetails) { Log "DETAIL: $($_.ErrorDetails.Message)" }
  exit 1
}
