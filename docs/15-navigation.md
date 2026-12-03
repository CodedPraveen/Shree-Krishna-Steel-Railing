# Authenticated navigation

Authenticated admin/owner and partner pages use one shared navbar. The shop name links home; admin/owner users see Sites, Bonuses, Partners, and Users; partners see My Sites. The logged-in name and logout action remain visible, while links collapse behind a mobile hamburger.

Every authenticated page renders a route-aware breadcrumb below the 56px desktop/52px mobile navbar. Breadcrumb links use Home and the relevant parent route; the current page is plain text. Site detail breadcrumbs use the loaded customer name. Detail pages also show a plain “← Back to sites” link. Links and buttons have 44px touch targets and visible keyboard focus.
