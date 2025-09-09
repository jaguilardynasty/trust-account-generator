import JSZip from 'jszip';
import Docxtemplater from 'docxtemplater';
import PizZip from 'pizzip';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const templateFile = formData.get('template_file');
    const directJson = formData.get('direct_json');
    const trustData = formData.get('trust_data');

    if (!templateFile) {
      return Response.json({ error: 'No template file provided' }, { status: 400 });
    }

    // Parse the context data
    let context = {};
    if (directJson) {
      context = JSON.parse(directJson);
      console.log('Direct JSON context:', context);
    } else if (trustData) {
      const data = JSON.parse(trustData);
      context = generateTrustContext(data);
      console.log('Form data context:', context);
    } else {
      return Response.json({ error: 'No context data provided' }, { status: 400 });
    }

    // Read template file
    const templateBuffer = await templateFile.arrayBuffer();
    
    // Preprocess template to convert Django/Jinja2 syntax to docxtemplater format
    const processedTemplate = await preprocessTemplate(templateBuffer);
    
    // Create PizZip instance from processed template
    const zip = new PizZip(processedTemplate);
    
    // Generate document using docxtemplater
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });

    // Render the document with our context data
    doc.render(context);

    // Get the generated document as buffer
    const output = doc.getZip().generate({
      type: 'arraybuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 4 }
    });

    // Return the generated document
    const filename = `${context.trust_name || 'trust_document'}.docx`.replace(/\s+/g, '_');
    
    return new Response(output, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error('Document generation error:', error);
    return Response.json({ 
      error: `Failed to generate document: ${error.message}` 
    }, { status: 500 });
  }
}

async function preprocessTemplate(templateBuffer) {
  try {
    const zip = new JSZip();
    const docxZip = await zip.loadAsync(templateBuffer);
    const documentXml = docxZip.file('word/document.xml');
    
    if (!documentXml) {
      return templateBuffer;
    }
    
    let xmlContent = await documentXml.async('text');
    console.log('Original XML length:', xmlContent.length);

    // Simple conversion map for docxtemplater syntax
    const conversionMap = {
      // Simple variables
      '{{ trust_name }}': '{trust_name}',
      '% trust_name %': '{trust_name}',
      '{{ company_name }}': '{company_name}',
      '% company_name %': '{company_name}',
      
      // Grantor variables
      '{{ grantor.full_name }}': '{grantor.full_name}',
      '{{grantor.full_name }}': '{grantor.full_name}',
      '% grantor.full_name %': '{grantor.full_name}',
      '{{ grantor.first_name }}': '{grantor.first_name}',
      '% grantor.first_name %': '{grantor.first_name}',
      '{{ grantor.last_name }}': '{grantor.last_name}',
      '% grantor.last_name %': '{grantor.last_name}',
      '{{ grantor.email }}': '{grantor.email}',
      '% grantor.email %': '{grantor.email}',
      '{{ grantor.phone }}': '{grantor.phone}',
      '% grantor.phone %': '{grantor.phone}',
      '{{ grantor.address }}': '{grantor.address.address1}',
      '% grantor.address %': '{grantor.address.address1}',
      '{{ grantor.address.address1 }}': '{grantor.address.address1}',
      '% grantor.address.address1 %': '{grantor.address.address1}',
    };

    // Apply simple conversions first
    let convertedXml = xmlContent;
    for (const [djangoSyntax, docxtemplaterSyntax] of Object.entries(conversionMap)) {
      convertedXml = convertedXml.replace(new RegExp(escapeRegExp(djangoSyntax), 'g'), docxtemplaterSyntax);
    }

    // Handle loops with proper pairing
    const loopStack = [];
    
    // Convert grantors loops
    convertedXml = convertedXml.replace(/\{\%\s*for\s+grantor\s+in\s+grantors\s*\%\}/g, () => {
      loopStack.push('grantors');
      return '{#grantors}';
    });
    convertedXml = convertedXml.replace(/\%\s*for\s+grantor\s+in\s+grantors\s*\%/g, () => {
      loopStack.push('grantors');
      return '{#grantors}';
    });
    
    // Convert beneficiaries loops
    convertedXml = convertedXml.replace(/\{\%\s*for\s+beneficiary\s+in\s+beneficiaries\s*\%\}/g, () => {
      loopStack.push('beneficiaries');
      return '{#beneficiaries}';
    });
    convertedXml = convertedXml.replace(/\%\s*for\s+beneficiary\s+in\s+beneficiaries\s*\%/g, () => {
      loopStack.push('beneficiaries');
      return '{#beneficiaries}';
    });
    
    // Convert assets loops
    convertedXml = convertedXml.replace(/\{\%\s*for\s+asset\s+in\s+assets\s*\%\}/g, () => {
      loopStack.push('assets');
      return '{#assets}';
    });
    convertedXml = convertedXml.replace(/\%\s*for\s+asset\s+in\s+assets\s*\%/g, () => {
      loopStack.push('assets');
      return '{#assets}';
    });

    // Convert endfor tags (match them with the most recent loop)
    convertedXml = convertedXml.replace(/\{\%\s*endfor\s*\%\}/g, () => {
      const currentLoop = loopStack.pop();
      return currentLoop ? `{/${currentLoop}}` : '{/}';
    });
    convertedXml = convertedXml.replace(/\%\s*endfor\s*\%/g, () => {
      const currentLoop = loopStack.pop();
      return currentLoop ? `{/${currentLoop}}` : '{/}';
    });

    // Convert loop variables (inside loops, docxtemplater uses simple property names)
    convertedXml = convertedXml.replace(/\{\{\s*beneficiary\.(\w+)\s*\}\}/g, '{$1}');
    convertedXml = convertedXml.replace(/\%\s*beneficiary\.(\w+)\s*\%/g, '{$1}');
    convertedXml = convertedXml.replace(/\{\{\s*grantor\.(\w+)\s*\}\}/g, '{$1}');
    convertedXml = convertedXml.replace(/\%\s*grantor\.(\w+)\s*\%/g, '{$1}');
    convertedXml = convertedXml.replace(/\{\{\s*asset\.(\w+)\s*\}\}/g, '{$1}');
    convertedXml = convertedXml.replace(/\%\s*asset\.(\w+)\s*\%/g, '{$1}');

    // Handle complex Jinja2 filters
    convertedXml = convertedXml.replace(/\{\{\s*'%.2f'\s*\|\s*format\(beneficiary\.distribution_percentage\)\s*\}\}%/g, '{distribution_percentage}%');
    convertedXml = convertedXml.replace(/\%\s*'%.2f'\s*\|\s*format\(beneficiary\.distribution_percentage\)\s*\%/g, '{distribution_percentage}%');

    console.log('Template preprocessing completed');
    
    // Update the XML in the zip
    docxZip.file('word/document.xml', convertedXml);
    
    // Return the modified template as ArrayBuffer for PizZip
    return await docxZip.generateAsync({ 
      type: 'arraybuffer', 
      compression: 'DEFLATE',
      compressionOptions: { level: 9 }
    });

  } catch (error) {
    console.error('Template preprocessing error:', error);
    return templateBuffer; // Return original if preprocessing fails
  }
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function generateTrustContext(formData) {
  const { grantorName, grantorEmail, grantorPhone, grantorAddress, beneficiaries, trustNames, companyName, equityAmount, transferDate } = formData;
  
  return {
    trust_name: trustNames[0] || 'Family Trust 1',
    grantor: {
      full_name: grantorName,
      first_name: grantorName.split(' ')[0] || '',
      last_name: grantorName.split(' ').slice(1).join(' ') || '',
      email: grantorEmail,
      phone: grantorPhone,
      address: {
        address1: grantorAddress
      }
    },
    // Plural arrays (as used in actual templates)
    grantors: [{
      full_name: grantorName,
      first_name: grantorName.split(' ')[0] || '',
      last_name: grantorName.split(' ').slice(1).join(' ') || '',
      email: grantorEmail,
      phone: grantorPhone,
      address: {
        address1: grantorAddress
      }
    }],
    beneficiaries: beneficiaries.map(name => ({
      full_name: name,
      first_name: name.split(' ')[0] || '',
      last_name: name.split(' ').slice(1).join(' ') || '',
      distribution_percentage: "100.00"
    })),
    assets: [{
      asset_name: `${companyName} Shares`,
      asset_description: "Business Interest"
    }],
    // Additional context variables
    company_name: companyName,
    equity_amount: equityAmount,
    transfer_date: transferDate,
    trust_number: 1,
    timestamp: new Date().toISOString()
  };
} 