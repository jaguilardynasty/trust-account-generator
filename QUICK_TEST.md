# Quick Test Guide

## ✅ Test Django/Jinja2 Template Support

Django/Jinja2 templates now work automatically! Here's how to test:

### Step 1: Create a Django/Jinja2 Template
1. Open Microsoft Word
2. Copy and paste this exact text (using Django/Jinja2 syntax):

```
TRUST AGREEMENT

Trust Name: {{ trust_name }}
Company: {{ company_name }}

GRANTOR
Full Name: {{ grantor.full_name }}
Email: {{ grantor.email }}
Phone: {{ grantor.phone }}
Address: {{ grantor.address.address1 }}

BENEFICIARIES
{% for item in beneficiary %}
• {{ item.full_name }} - {{ item.distribution_percentage }}%
{% endfor %}

ASSETS
{% for item in asset %}
• {{ item.asset_name }}: {{ item.asset_description }}
{% endfor %}

This document uses Django/Jinja2 syntax and is automatically converted!
```

3. Save as `django-test-template.docx`

### Step 2: Test with Your JSON
1. Go to http://localhost:3003
2. Toggle to **JSON Mode**
3. Paste your JSON:

```json
{
  "trust_name": "B.J. Family Trust 1",
  "grantor": {
    "full_name": "Billy James",
    "first_name": "Billy",
    "last_name": "James",
    "email": "jaguilar+ask@getdynasty.com",
    "phone": "+16509226581",
    "address": {
      "address1": "123 Main St"
    }
  },
  "beneficiary": [
    {
      "full_name": "Billy James",
      "first_name": "Billy",
      "last_name": "James",
      "distribution_percentage": "100.00"
    }
  ],
  "assets": [
    {
      "asset_name": "Carta Shares",
      "asset_description": "Business Interest"
    }
  ],
  "company_name": "Carta",
  "trust_number": 1,
  "timestamp": "2025-07-21T18:45:24.033Z"
}
```

4. Upload your `django-test-template.docx`
5. Click **Generate Trust Document**

### Expected Result
✅ **Should work perfectly with Django/Jinja2 templates**
✅ **Should download a populated DOCX file**
✅ **All variables should be filled in correctly**
✅ **No "Corrupted zip" errors**

## 🎯 Variable Names Match Perfectly

Your JSON structure already matches the template variables:
- `trust_name` → `{{ trust_name }}`
- `grantor.full_name` → `{{ grantor.full_name }}`
- `grantor.address.address1` → `{{ grantor.address.address1 }}`
- `beneficiary` array → `{% for item in beneficiary %}`
- `asset` array → `{% for item in asset %}`

**No changes needed to your JSON structure - it's perfect!** 🎉 