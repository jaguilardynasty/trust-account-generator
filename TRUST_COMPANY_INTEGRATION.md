# Trust Company Integration Guide

## 🚀 Quick Start - Trust Company Workflow

Your existing Trust Company workflow now works seamlessly! No need to learn new syntax or convert templates.

### Step 1: Switch to JSON Mode
1. Open the application at http://localhost:3000
2. Toggle the switch at the top from "Form" to "JSON"
3. You'll see a large text area for JSON input

### Step 2: Copy Your JSON
Copy your JSON from the Trust Company application. Example format:
```json
{
  "trust_name": "B.J. Family Trust 1",
  "why_do_you_want_to_protect_assets": "Asset protection and estate planning",
  "people": [
    {
      "full_name": "Billy James",
      "first_name": "Billy",
      "last_name": "James", 
      "email": "billy.james@example.com",
      "phone": "+1-555-123-4567",
      "address": {
        "address_line_1": "123 Main Street"
      },
      "is_grantor": true,
      "is_beneficiary": false,
      "is_trustee": false,
      "is_successor_trustee": false,
      "is_administrator": false,
      "is_advisor": false,
      "is_trust_protector": false,
      "is_investment_advisor": false,
      "is_distribution_committee": false
    },
    {
      "full_name": "Sarah James",
      "first_name": "Sarah", 
      "last_name": "James",
      "email": "sarah@example.com",
      "phone": "+1-555-123-4568",
      "is_grantor": false,
      "is_beneficiary": true,
      "is_trustee": false,
      "is_successor_trustee": false,
      "is_administrator": false,
      "is_advisor": false,
      "is_trust_protector": false,
      "is_investment_advisor": false,
      "is_distribution_committee": false
    },
    {
      "full_name": "Dynasty Trust Company",
      "email": "lpaulus@getdynasty.com",
      "phone": "+1-555-DYNASTY",
      "is_grantor": false,
      "is_beneficiary": false,
      "is_trustee": true,
      "is_successor_trustee": false,
      "is_administrator": false,
      "is_advisor": false,
      "is_trust_protector": false,
      "is_investment_advisor": false,
      "is_distribution_committee": false
    }
  ],
  "assets": [
    {
      "asset_name": "TechCorp Shares",
      "asset_description": "Business Interest"
    }
  ],
  "allocations": [
    {
      "person": {
        "full_name": "Sarah James"
      },
      "distribution_percentage": "100.00"
    }
  ],
  "company_name": "TechCorp"
}
```

### Step 3: Upload Your Template
Upload your existing .docx template with Django/Jinja2 syntax. Examples:

✅ **These work automatically:**
- `% trust_name %`
- `{{ grantor.full_name }}`
- `{{ grantor.email }}`
- `{{ grantor.address.address1 }}`
- `{% for beneficiary in beneficiaries %}`
- `{{ beneficiary.full_name }}`
- `{{ beneficiary.distribution_percentage }}%`
- `{% endfor %}`
- `{% for asset in assets %}`
- `{{ asset.asset_name }}`
- `{% endfor %}`

### Step 4: Generate Document
Click "Generate Trust Document" and your document will be created using the exact same process as the Trust Company app! 

**🎉 Your existing templates work without any changes!**

## 🔧 Template Syntax Support

### Django/Jinja2 Syntax (Your Current Templates)
```
% variable %                    ← Simple variables
{{ object.property }}           ← Object properties  
{% for item in items %}         ← Start loops
{{ item.property }}             ← Loop variables
{% endfor %}                    ← End loops
```

### Available Variables
All Trust Company variables are supported:

#### Trust Information
- `trust_name`
- `company_name` 
- `trust_number`
- `transfer_date`
- `equity_amount`

#### Grantor
- `grantor.full_name`
- `grantor.first_name`
- `grantor.last_name`
- `grantor.email`
- `grantor.phone`
- `grantor.address` (now contains the address string directly)

#### Beneficiaries (Array)
```
{% for beneficiary in beneficiaries %}
{{ beneficiary.full_name }}
{{ beneficiary.first_name }}
{{ beneficiary.last_name }}
{{ beneficiary.distribution_percentage }}
{% endfor %}
```

#### Assets (Array)
```
{% for asset in assets %}
{{ asset.asset_name }}
{{ asset.asset_description }}
{% endfor %}
```

#### Trustee (Dynasty Trust Company)
- `trustee.full_name`
- `trustee.email`
- `trustee.phone`

## 📁 Test Files

We've included test files to help you get started:

1. **`test-trust-company-json.json`** - Sample JSON in Trust Company format
2. **`test-django-template.txt`** - Sample template with Django/Jinja2 syntax

### How to Test:
1. Copy content from `test-trust-company-json.json`
2. Paste into JSON mode in the application
3. Copy content from `test-django-template.txt` 
4. Paste into Microsoft Word and save as `test-template.docx`
5. Upload the .docx file and generate your document!

## ✅ What's Automatically Converted

The system automatically converts your Django/Jinja2 syntax to work with our document generator:

| Your Template | Converted To |
|---------------|--------------|
| `% trust_name %` | `{trust_name}` |
| `{{ grantor.full_name }}` | `{grantor.full_name}` |
| `{% for beneficiary in beneficiaries %}` | `{#beneficiaries}` |
| `{% endfor %}` | `{/beneficiaries}` |

**You don't need to do anything** - this happens automatically when you upload your template!

## 🔧 Troubleshooting

### Common Issues:

1. **"Template conversion error"**
   - Check that your template has valid Django/Jinja2 syntax
   - Make sure all `{% for %}` loops have matching `{% endfor %}` tags

2. **"Invalid JSON format"**
   - Validate your JSON using a JSON validator
   - Make sure all quotes are properly escaped

3. **Missing variables in output**
   - Check that your JSON has the required fields
   - Verify variable names match exactly (case-sensitive)

### Need Help?
1. Check the example files: `test-trust-company-json.json` and `test-django-template.txt`
2. Look at `TEMPLATE_INSTRUCTIONS.md` for additional syntax examples
3. The application provides helpful error messages if something goes wrong

## 🎯 Benefits

- ✅ **No Learning Curve** - Use your existing templates and JSON
- ✅ **No Conversion Needed** - Templates work automatically  
- ✅ **Same Workflow** - Copy, paste, upload, generate
- ✅ **100% Compatible** - Identical to Trust Company process
- ✅ **Error Prevention** - Automatic syntax conversion prevents mistakes

Your Trust Company integration is now complete! 🎉 