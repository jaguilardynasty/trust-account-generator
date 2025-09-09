# Document Template Instructions

## Creating .docx Templates

**IMPORTANT**: Use the correct syntax with curly braces `{variable}`, NOT percent signs `%variable%`

### Template Syntax Rules

✅ **CORRECT Syntax:**
```
{trust_name}                    ← Simple variable
{grantor.full_name}            ← Object property  
{#beneficiaries}               ← Start array loop
  {full_name}                  ← Variable inside loop
{/beneficiaries}               ← End array loop
```

❌ **WRONG Syntax:**
```
% trust_name %                 ← Don't use percent signs
{{ grantor.full_name }}        ← Don't use double braces
{% for grantor in grantors %}  ← Don't use Django/Jinja2 syntax
```

### Available Variables

#### Trust Information
- `{trust_name}` - The name of the trust
- `{company_name}` - The company name
- `{equity_amount}` - Amount of equity to gift
- `{transfer_date}` - Transfer date

#### Grantor Information
- `{grantor.full_name}` - Grantor's full name
- `{grantor.first_name}` - Grantor's first name  
- `{grantor.last_name}` - Grantor's last name
- `{grantor.email}` - Grantor's email
- `{grantor.phone}` - Grantor's phone
- `{grantor.address}` - Grantor's address

#### Beneficiaries (Array - use loops)
For multiple beneficiaries, use:
```
{#beneficiaries}
Beneficiary: {full_name}
First Name: {first_name}
Last Name: {last_name}
Distribution: {distribution_percentage}%
{/beneficiaries}
```

#### Trustee Information
- `{trustee.full_name}` - Trustee's full name (Dynasty Trust Company)
- `{trustee.first_name}` - Trustee's first name
- `{trustee.last_name}` - Trustee's last name
- `{trustee.email}` - Trustee's email
- `{trustee.phone}` - Trustee's phone

#### Assets (Array - use loops)
For multiple assets, use:
```
{#assets}
Asset: {asset_name}
Description: {asset_description}
{/assets}
```

### Complete Working Example Template

Copy this exact text into Microsoft Word and save as .docx:

```
TRUST AGREEMENT

===================================
BASIC INFORMATION
===================================
Trust Name: {trust_name}
Company: {company_name}
Transfer Date: {transfer_date}
Equity Amount: {equity_amount}

===================================
GRANTOR INFORMATION
===================================
Full Name: {grantor.full_name}
First Name: {grantor.first_name}
Last Name: {grantor.last_name}
Email: {grantor.email}
Phone: {grantor.phone}
Address: {grantor.address}

===================================
BENEFICIARIES
===================================
{#beneficiaries}
• {full_name}
  - First Name: {first_name}
  - Last Name: {last_name}
  - Distribution: {distribution_percentage}%

{/beneficiaries}

===================================
TRUSTEE
===================================
Trustee Name: {trustee.full_name}
Email: {trustee.email}
Phone: {trustee.phone}

===================================
ASSETS TO TRANSFER
===================================
{#assets}
• {asset_name}
  Description: {asset_description}

{/assets}

This document was generated automatically.
```

### How to Create Template

1. **Copy the example above** (the complete working example)
2. **Open Microsoft Word**
3. **Paste the text** exactly as shown (including all the curly braces)
4. **Save as .docx format**
5. **Upload to the form** and test!

### Common Mistakes to Avoid

❌ **Don't use:** `% for grantor in grantors %`
✅ **Use instead:** `{#grantors}{full_name}{/grantors}`

❌ **Don't use:** `{{ variable }}`
✅ **Use instead:** `{variable}`

❌ **Don't use:** `{% if condition %}`
✅ **Use instead:** Just use the variables directly

### Testing Your Template

1. Create a simple template with just: `{trust_name}` and `{grantor.full_name}`
2. Upload and test
3. If it works, add more variables gradually
4. Use the complete example above as a reference

The system uses **docx-templates** library syntax, not Django/Jinja2 syntax! 