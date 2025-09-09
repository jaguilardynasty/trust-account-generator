# Trust Information Portal

A modern web application for creating trust structures with automated document generation and valuation workflows. **Full Django/Jinja2 template support with Trust Company compatibility!**

## Features

### 🎯 Core Functionality
- **Trust Form Management** - Streamlined data entry for grantors, beneficiaries, and trust details
- **Direct JSON Upload** - Upload JSON directly from Trust Company apps (exact same format)
- **Automatic Trust Name Generation** - Dynamic naming based on grantor initials with editable names
- **Address & Transfer Date Management** - Single address field with auto-populated transfer dates
- **Gift Valuation Email Generation** - Professional email templates for valuation requests

### 📄 Document Generation
- **🆕 Full Django/Jinja2 Template Support** - Use your existing Trust Company templates without any conversion!
- **Trust Company Compatibility** - 100% compatible with existing trust company workflows and templates
- **Safe DOCX Processing** - Proper ZIP/XML handling ensures no file corruption
- **Template Variable Support** - Comprehensive variable system for grantors, beneficiaries, trustees, and assets
- **File Upload & Processing** - Upload .docx templates and generate populated documents
- **Dynasty Trust Company Integration** - Automatic trustee assignment to Dynasty Trust Company

### 🔄 Dual Input Modes
1. **Form Mode** - User-friendly form interface for new users
2. **JSON Mode** - Direct paste from Trust Company applications (supports Django/Jinja2 templates!)

### 📊 JSON Export Formats
- **Trust Company Import Format** - API-ready JSON for direct import into trust management systems
- **Original Format** - Legacy JSON structure for backwards compatibility
- **Live Preview** - Real-time JSON generation as you type

## Django/Jinja2 Template Support

### ✅ Automatic Template Conversion
Your existing Trust Company templates work automatically! No conversion needed:

```
✅ SUPPORTED: % trust_name %
✅ SUPPORTED: {{ grantor.full_name }}
✅ SUPPORTED: {% for beneficiary in beneficiaries %}
✅ SUPPORTED: {{ beneficiary.full_name }}
✅ SUPPORTED: {% endfor %}
```

### 🔧 Safe DOCX Processing
- **ZIP-aware conversion** - Properly extracts and modifies only the XML content
- **No file corruption** - Preserves all DOCX structure and formatting
- **Automatic detection** - Detects Django/Jinja2 syntax and converts safely
- **Fallback protection** - Returns original template if conversion fails

### Template Variables Available
- Trust information (`trust_name`, `company_name`, `transfer_date`)
- Grantor details (`grantor.full_name`, `grantor.email`, `grantor.address.address1`)
- Beneficiary arrays with distribution percentages
- Trustee information (Dynasty Trust Company)
- Asset details and descriptions

## Template Support

### Django/Jinja2 Templates (Trust Company Format) ✅
```
% trust_name %
{{ grantor.full_name }}
{% for beneficiary in beneficiaries %}
  {{ beneficiary.full_name }} - {{ beneficiary.distribution_percentage }}%
{% endfor %}
```

### docx-templates Format (Also Supported) ✅
```
{trust_name}
{grantor.full_name}
{#beneficiaries}
  {full_name} - {distribution_percentage}%
{/beneficiaries}
```

**Both formats work automatically!** The system detects and converts Django/Jinja2 syntax safely.

## Trust Company JSON Integration

### ✅ Full JSON Compatibility
Your Trust Company JSON works perfectly! The data format is 100% compatible:

```json
{
  "trust_name": "B.J. Family Trust 1",
  "grantor": {
    "full_name": "Billy James",
    "address": {
      "address1": "123 Main Street"
    }
  },
  "beneficiaries": [...],
  "assets": [...]
}
```

### 🔄 Easy Workflow
1. **Export JSON** from your Trust Company application
2. **Switch to JSON Mode** in our application
3. **Paste the JSON** directly (no modifications needed)
4. **Create template** using docx-templates syntax (`working-template.txt`)
5. **Generate document** - data populates perfectly!

## Tech Stack

- **Frontend**: Next.js 13+, React, Tailwind CSS
- **Document Processing**: docx-templates 
- **API**: Next.js API Routes
- **Styling**: Tailwind CSS with responsive design

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3003](http://localhost:3003) to access the application.

## Usage

### Option 1: Trust Company Integration (Recommended)
1. **Switch to JSON Mode** using the toggle at the top
2. **Copy JSON** from your Trust Company application
3. **Paste directly** into the JSON textarea
4. **Create template** using docx-templates syntax (`working-template.txt`)
5. **Generate documents** - uses the same data structure as Trust Company

### Option 2: Form-Based Entry
1. **Fill out the trust form** with grantor information, beneficiaries, and company details
2. **Upload a .docx template** with the required variables
3. **Generate documents** - The system will populate your template with form data
4. **Export JSON** in either Trust Company or Original format
5. **Generate email** for gift valuation requests

## Template Creation

### Quick Start Template
1. Copy content from `working-template.txt`
2. Paste into Microsoft Word
3. Save as .docx format
4. Upload and test!

### Available Variables
- Trust information (`trust_name`, `company_name`, `transfer_date`)
- Grantor details (`grantor.full_name`, `grantor.email`, `grantor.address`)
- Beneficiary arrays with distribution percentages
- Trustee information (Dynasty Trust Company)
- Asset details and descriptions

## API Endpoints

- `POST /api/generate-trust-documents` - Document generation with template upload
  - Supports both form data (`trust_data`) and direct JSON (`direct_json`)
  - Built using Trust Company's proven architecture

## Trust Company Integration

This system provides JSON compatibility with existing Trust Company workflows:
- **Same JSON Structure**: Uses identical data formats
- **Same Variable Names**: All template variables match exactly
- **Dynasty Integration**: Automatic trustee assignment following industry standards

Simply copy your JSON from the Trust Company app, paste it here, create a template using docx-templates syntax, and generate documents!
