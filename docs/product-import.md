# Xano addition: POST /catalog/inspect-url

Authenticated only. Request { "url": "https://retailer.example/product" }. Response { "name": "Example table", "dimensions": [1.2,0.75,0.6], "category": "Table", "color": "#aabbcc", "source_url": "https://retailer.example/product", "warnings": [] }. Dimensions are [width,height,depth] in meters; return null when unknown. Never guess missing dimensions. Color and category optional. Frontend requires user confirmation before placing an object.

Server must enforce HTTPS, domain allowlist, DNS/IP validation blocking private, loopback, link-local and reserved ranges, validate every redirect, enforce timeouts and body size limits, rate limit per user, strip credentials and tracking parameters, and respect retailer terms. Prefer structured Product JSON-LD, then clearly labeled product specifications. Never send user geometry or account details to retailers. No browser scraping or AI provider is required. This endpoint is a proposed addition; the frontend has manual entry fallback until Xano implements it.

Wall material adds optional texture enum smooth, mop_head, orange_peel, knockdown. Wall treatment properties include side (left/right) and spacing (meters). Object geometry may include bed_size and shape (rect, ellipse, l_shape). Preserve these optional fields in scene document validation.
