# Roles and permissions

| Action                             |                    Owner/Admin |        Partner | Public visitor |
| ---------------------------------- | -----------------------------: | -------------: | -------------: |
| Sign in with OTP                   |                            Yes |            Yes |             No |
| View own profile                   |                            Yes |            Yes |             No |
| Manage admins/partners             |                            Yes |             No |             No |
| View/search partner records        |                            Yes |             No |             No |
| Edit partner name/address          |                            Yes |             No |             No |
| Enable/disable partner account     |                            Yes |             No |             No |
| Change partner trusted flag        |                            Yes |             No |             No |
| Submit a lead/site                 |           Yes, for any partner | Yes, self only |             No |
| View site details                  |                            All | Own sites only |             No |
| Approve/reject a site              |                            Yes |             No |             No |
| Mark completed                     |                            Yes |             No |             No |
| Record customer payment            |                            Yes |             No |             No |
| Configure/assign bonus amount      |                            Yes |             No |             No |
| Mark bonus paid                    |                            Yes |             No |             No |
| View audit log                     |                            Yes |             No |             No |
| Record/correct customer payment    | Owner/Admin / Owner correction |             No |             No |
| Set/approve/pay bonus              |                    Owner/Admin |             No |             No |
| Edit portfolio photos/testimonials |                            Yes |             No |             No |
| View public portfolio              |                       No login |       No login |            Yes |
| Submit partner application         |                       No login |             No |            Yes |
| Review partner applications        |                            Yes |             No |             No |

Authorization is enforced in backend handlers and database access, not only by hiding UI controls. Admin actions are themselves audit-logged where they change business state.
