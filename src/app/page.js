'use client';

import { useState } from 'react';

export default function Home() {
  const [grantorName, setGrantorName] = useState('');
  const [grantorEmail, setGrantorEmail] = useState('');
  const [grantorPhone, setGrantorPhone] = useState('');
  const [grantorAddress, setGrantorAddress] = useState('');
  const [equityAmount, setEquityAmount] = useState('');
  const [transferDate, setTransferDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
  });
  const [beneficiaries, setBeneficiaries] = useState(['']);
  const [trustNames, setTrustNames] = useState(['']);
  const [companyName, setCompanyName] = useState('');
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [templateFile, setTemplateFile] = useState(null);
  const [isGeneratingDoc, setIsGeneratingDoc] = useState(false);
  const [useDirectJson, setUseDirectJson] = useState(false);
  const [directJson, setDirectJson] = useState('');
  const [clientInfoText, setClientInfoText] = useState('');

  // Helper function to parse full name into first and last name
  const parseFullName = (fullName) => {
    const names = fullName.trim().split(' ');
    if (names.length === 1) {
      return { first_name: names[0], last_name: '' };
    }
    const lastName = names[names.length - 1];
    const firstName = names.slice(0, -1).join(' ');
    return { first_name: firstName, last_name: lastName };
  };

  // Generate trust names based on grantor initials and beneficiaries count
  const generateTrustNames = (grantorName, beneficiaryCount) => {
    if (!grantorName.trim()) return [];
    
    const names = grantorName.trim().split(' ');
    const firstInitial = names[0].charAt(0).toUpperCase();
    const lastName = names[names.length - 1]; // Get full last name
    
    const trustNames = [];
    for (let i = 1; i <= beneficiaryCount; i++) {
      trustNames.push(`${firstInitial}. ${lastName} Family Trust ${i}`);
    }
    return trustNames;
  };

  // Update trust names when grantor name or beneficiaries change
  const updateTrustNames = (newGrantorName, newBeneficiaries) => {
    const filteredBeneficiaries = newBeneficiaries.filter(b => b.trim() !== '');
    const newTrustNames = generateTrustNames(newGrantorName, filteredBeneficiaries.length);
    setTrustNames(newTrustNames);
  };

  const addBeneficiary = () => {
    const newBeneficiaries = [...beneficiaries, ''];
    setBeneficiaries(newBeneficiaries);
    updateTrustNames(grantorName, newBeneficiaries);
  };

  const removeBeneficiary = (index) => {
    if (beneficiaries.length > 1) {
      const newBeneficiaries = beneficiaries.filter((_, i) => i !== index);
      setBeneficiaries(newBeneficiaries);
      updateTrustNames(grantorName, newBeneficiaries);
    }
  };

  const updateBeneficiary = (index, value) => {
    const updated = [...beneficiaries];
    updated[index] = value;
    setBeneficiaries(updated);
    updateTrustNames(grantorName, updated);
  };

  const updateGrantorName = (value) => {
    setGrantorName(value);
    updateTrustNames(value, beneficiaries);
  };

  const updateTrustName = (index, value) => {
    const updated = [...trustNames];
    updated[index] = value;
    setTrustNames(updated);
  };

  const generateGiftValuationEmail = () => {
    const grantorParsed = parseFullName(grantorName);

    // Format transfer date as MM/DD
    const formatTransferDate = (dateString) => {
      if (!dateString) return '[transfer date]';
      const date = new Date(dateString);
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${month}/${day}`;
    };

    const email = `Hey all,

${grantorParsed.first_name || '[GRANTOR FIRST NAME]'} needs a gift valuation. Can you help him get set up with our Dynasty discount please? Info below:

Full Name: ${grantorName || '[grantor full name]'}
Company name: ${companyName || '[company name]'}
Amount to gift: ${equityAmount || '[amount of equity to give]'}
Transfer date: ${formatTransferDate(transferDate)}
Grantor address: ${grantorAddress || '[grantor address]'}
Share class : Common
Date of valuation: same as transfer date

Best,
Jordi Aguilar`;

    return email;
  };

  const handleEmailGeneration = () => {
    setShowEmailModal(true);
  };

  const copyEmailToClipboard = () => {
    const email = generateGiftValuationEmail();
    navigator.clipboard.writeText(email).then(() => {
      alert('Email copied to clipboard!');
      setShowEmailModal(false);
    }).catch(() => {
      alert('Failed to copy email. Please select and copy manually.');
    });
  };

  const copyJsonToClipboard = (jsonObject, trustName = 'JSON') => {
    const jsonString = JSON.stringify(jsonObject, null, 2);
    navigator.clipboard.writeText(jsonString).then(() => {
      alert(`${trustName} copied to clipboard!`);
    }).catch(() => {
      alert('Failed to copy JSON. Please select and copy manually.');
    });
  };

  const handleTemplateFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.name.endsWith('.docx')) {
      setTemplateFile(file);
    } else {
      alert('Please select a .docx file');
      e.target.value = '';
    }
  };

  const handleGenerateDocument = async () => {
    if (!templateFile) {
      alert('Please select a template file first');
      return;
    }

    // Validate based on mode
    if (useDirectJson) {
      if (!directJson.trim()) {
        alert('Please enter JSON data');
        return;
      }
      
      // Try to parse JSON to validate it
      try {
        JSON.parse(directJson);
      } catch (e) {
        alert('Invalid JSON format. Please check your JSON syntax.');
        return;
      }
    } else {
      // Validate form fields
      if (!grantorName || !grantorEmail || !grantorPhone || !companyName || beneficiaries.filter(b => b.trim()).length === 0) {
        alert('Please fill in all required fields before generating document');
        return;
      }
    }

    setIsGeneratingDoc(true);

    try {
      // Create form data for the API call (matching trust company's approach)
      const formData = new FormData();
      formData.append('template_file', templateFile);

      if (useDirectJson) {
        // Direct JSON mode (like trust company app)
        formData.append('direct_json', directJson);
      } else {
        // Form mode (our original approach)
        const trustData = {
          grantorName,
          grantorEmail,
          grantorPhone,
          grantorAddress,
          beneficiaries: beneficiaries.filter(b => b.trim() !== ''),
          trustNames: trustNames.filter(t => t.trim() !== ''),
          companyName,
          equityAmount,
          transferDate,
        };
        formData.append('trust_data', JSON.stringify(trustData));
      }

      // Call our API route (supports both trust company and form formats)
      const response = await fetch('/api/generate-trust-documents', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate document');
      }

      // Download the generated document
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      
      // Use trust name from JSON if available, otherwise use form data
      let fileName = 'trust_document.docx';
      if (useDirectJson) {
        try {
          const jsonData = JSON.parse(directJson);
          fileName = `${jsonData.trust_name || 'trust'}_document.docx`;
        } catch (e) {
          // Use default name
        }
      } else {
        fileName = `${trustNames[0] || 'trust'}_document.docx`;
      }
      
      a.download = fileName.replace(' ', '_');
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      alert('Document generated and downloaded successfully!');
    } catch (error) {
      console.error('Document generation error:', error);
      alert(`Failed to generate document: ${error.message}`);
    } finally {
      setIsGeneratingDoc(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const formData = {
      grantorName,
      grantorEmail,
      grantorPhone,
      grantorAddress,
      equityAmount,
      transferDate,
      beneficiaries: beneficiaries.filter(b => b.trim() !== ''),
      trustNames: trustNames.filter(t => t.trim() !== ''),
      companyName,
      timestamp: new Date().toISOString()
    };

    console.log('Form Data:', formData);
    alert('Form submitted successfully! Check console for JSON output.');
  };

  // Helper function to parse client information text
  const parseClientInfo = (text) => {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);
    
    let founderName = '';
    let phone = '';
    let email = '';
    let company = '';
    let beneficiaryList = [];
    let equityPercent = '';
    let address = '';
    
    lines.forEach(line => {
      if (line.startsWith('Founder:')) {
        // Extract name from "Founder: [Name] just bought QSBS! ..."
        const match = line.match(/Founder:\s*([^!@]+?)(?:\s+just|\s+@|$)/i);
        if (match) {
          founderName = match[1].trim();
        }
      } else if (line.startsWith('Phone')) {
        const match = line.match(/Phone\s*:?\s*(.+)/i);
        if (match) {
          phone = match[1].trim();
        }
      } else if (line.startsWith('Email:')) {
        const match = line.match(/Email:\s*(.+)/i);
        if (match) {
          email = match[1].trim();
        }
      } else if (line.startsWith('Company:')) {
        const match = line.match(/Company:\s*(.+)/i);
        if (match) {
          company = match[1].trim();
        }
      } else if (line.startsWith('Beneficiaries:')) {
        const match = line.match(/Beneficiaries:\s*(.+)/i);
        if (match) {
          // Parse beneficiaries like "Name1 (8%), Name2 (10%), Name3 and Name4 (7%)"
          const benefText = match[1];
          const benefMatches = benefText.match(/([^(),]+?)(?:\s*\([^)]*\))?(?:\s*,\s*|$)/g);
          if (benefMatches) {
            beneficiaryList = benefMatches.map(b => 
              b.replace(/\([^)]*\)/, '').replace(/,\s*$/, '').trim()
            ).filter(b => b);
          }
        }
      } else if (line.includes('% of Equity to gift:') || line.includes('Equity to gift:')) {
        const match = line.match(/(?:% of )?Equity to gift:\s*(.+)/i);
        if (match) {
          equityPercent = match[1].trim();
        }
      } else if (line.startsWith('Address:')) {
        const match = line.match(/Address:\s*(.+)/i);
        if (match) {
          address = match[1].trim();
        }
      }
    });
    
    return {
      founderName,
      phone,
      email,
      company,
      beneficiaryList,
      equityPercent,
      address
    };
  };

  const handleQuickParse = () => {
    if (!clientInfoText.trim()) {
      alert('Please enter client information to parse');
      return;
    }
    
    const parsed = parseClientInfo(clientInfoText);
    
    // Populate the form fields
    updateGrantorName(parsed.founderName);
    setGrantorEmail(parsed.email);
    setGrantorPhone(parsed.phone);
    setGrantorAddress(parsed.address);
    setCompanyName(parsed.company);
    setEquityAmount(parsed.equityPercent);
    
    // Set beneficiaries (ensure at least one empty entry)
    const newBeneficiaries = parsed.beneficiaryList.length > 0 ? parsed.beneficiaryList : [''];
    setBeneficiaries(newBeneficiaries);
    updateTrustNames(parsed.founderName, newBeneficiaries);
    
    alert('Client information parsed and populated successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white shadow-lg rounded-lg p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 text-center">
              Trust Information Form
            </h1>
            <p className="text-gray-600 text-center mt-2">
              Enter trust details with automatic trust name generation
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mode Toggle */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-medium text-blue-900">Input Mode</h3>
                <div className="flex items-center space-x-3">
                  <span className={`text-sm ${!useDirectJson ? 'font-medium text-blue-900' : 'text-blue-600'}`}>Form</span>
                  <button
                    type="button"
                    onClick={() => setUseDirectJson(!useDirectJson)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      useDirectJson ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        useDirectJson ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className={`text-sm ${useDirectJson ? 'font-medium text-blue-900' : 'text-blue-600'}`}>JSON</span>
                </div>
              </div>
              <p className="text-sm text-blue-700">
                {useDirectJson 
                  ? '🔄 JSON Mode: Paste JSON directly from the Trust Company app (supports Django/Jinja2 templates!)'
                  : '📝 Form Mode: Fill out the form below to generate trust data'
                }
              </p>
            </div>

            {useDirectJson ? (
              /* JSON Input Mode */
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Trust Company JSON Input</h3>
                <div>
                  <label htmlFor="directJson" className="block text-sm font-medium text-gray-700 mb-2">
                    Paste your JSON data here *
                  </label>
                  <textarea
                    id="directJson"
                    value={directJson}
                    onChange={(e) => setDirectJson(e.target.value)}
                    required={useDirectJson}
                    rows={15}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                    placeholder={JSON.stringify({
                      "trust_name": "B.J. Family Trust 1",
                      "grantor": {
                        "full_name": "Billy James",
                        "first_name": "Billy",
                        "last_name": "James",
                        "email": "billy@example.com",
                        "phone": "+1234567890",
                        "address": {
                          "address1": "123 Main Street"
                        }
                      },
                      "beneficiaries": [
                        {
                          "full_name": "John Doe",
                          "first_name": "John",
                          "last_name": "Doe",
                          "distribution_percentage": "100.00"
                        }
                      ],
                      "assets": [
                        {
                          "asset_name": "Company Holdings Shares",
                          "asset_description": "Business Interest"
                        }
                      ],
                      "company_name": "My Company",
                      "trust_number": 1,
                      "timestamp": new Date().toISOString()
                    }, null, 2)}
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    💡 Copy and paste JSON from the Trust Company app. This supports the exact same format and Django/Jinja2 templates.
                  </p>
                </div>
              </div>
            ) : (
              /* Form Input Mode */
              <div className="space-y-6">
                
                {/* Quick Parse Input */}
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-purple-900 mb-3">📝 Quick Parse Client Information</h3>
                  <div>
                    <label htmlFor="clientInfoText" className="block text-sm font-medium text-purple-700 mb-2">
                      Copy-paste client information from email/text
                    </label>
                    <textarea
                      id="clientInfoText"
                      value={clientInfoText}
                      onChange={(e) => setClientInfoText(e.target.value)}
                      rows={8}
                      className="w-full px-4 py-3 border border-purple-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-sm"
                      placeholder={`Founder: William Johnson just bought QSBS! @Jordi Aguilar @edison @Alessandro Chesser
Phone : +15129172007
Email: will@gydehealth.ai
Company: Gyde, Inc
Coupon Code: LDBK34D
Beneficiaries: William Corrigan Johnson IV (8%), Katie Johnson (8%), Corry and Tammy Johnson (7%), Ben Johnson (7%)
% of Equity to gift: 30%
Address: 3920 Greystone Drive Austin, TX 78731
Do they use Carta?: Yes
Keep the flywheel going fellas!`}
                    />
                    <div className="flex gap-2 mt-3">
                      <button
                        type="button"
                        onClick={handleQuickParse}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                      >
                        🚀 Parse & Fill Form
                      </button>
                      <button
                        type="button"
                        onClick={() => setClientInfoText('')}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        Clear
                      </button>
                    </div>
                    <p className="text-sm text-purple-600 mt-2">
                      💡 This will automatically parse the information and fill out the form fields below. Supports various text formats from emails or messages.
                    </p>
                  </div>
                </div>

            {/* Grantor Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Grantor Information</h3>
              
              <div>
                <label htmlFor="grantorName" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="grantorName"
                  value={grantorName}
                  onChange={(e) => updateGrantorName(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter the grantor's full name"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="grantorEmail" className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="grantorEmail"
                    value={grantorEmail}
                    onChange={(e) => setGrantorEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="grantor@example.com"
                  />
                </div>

                <div>
                  <label htmlFor="grantorPhone" className="block text-sm font-medium text-gray-700 mb-2">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    id="grantorPhone"
                    value={grantorPhone}
                    onChange={(e) => setGrantorPhone(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="+1234567890"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="grantorAddress" className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <input
                  type="text"
                  id="grantorAddress"
                  value={grantorAddress}
                  onChange={(e) => setGrantorAddress(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="123 Main Street, Apt 4B, Suite 100"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="equityAmount" className="block text-sm font-medium text-gray-700 mb-2">
                    Amount of Equity to Gift *
                  </label>
                  <input
                    type="text"
                    id="equityAmount"
                    value={equityAmount}
                    onChange={(e) => setEquityAmount(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 10% equity, $500,000 value, 1,000 shares"
                  />
                </div>

                <div>
                  <label htmlFor="transferDate" className="block text-sm font-medium text-gray-700 mb-2">
                    Transfer Date *
                  </label>
                  <input
                    type="date"
                    id="transferDate"
                    value={transferDate}
                    onChange={(e) => setTransferDate(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Beneficiaries */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Beneficiaries *
              </label>
              <div className="space-y-3">
                {beneficiaries.map((beneficiary, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={beneficiary}
                      onChange={(e) => updateBeneficiary(index, e.target.value)}
                      required
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder={`Beneficiary ${index + 1} name`}
                    />
                    {beneficiaries.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeBeneficiary(index)}
                        className="px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                        title="Remove beneficiary"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
              
              <button
                type="button"
                onClick={addBeneficiary}
                className="mt-3 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
              >
                + Add Beneficiary
              </button>
            </div>

            {/* Trust Names - Auto-generated but editable */}
            {trustNames.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Trust Names (auto-generated, editable)
                </label>
                <div className="space-y-3">
                  {trustNames.map((trustName, index) => (
                    <input
                      key={index}
                      type="text"
                      value={trustName}
                      onChange={(e) => updateTrustName(index, e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder={`Trust ${index + 1} name`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Company Name */}
            <div>
              <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-2">
                Company Name *
              </label>
              <input
                type="text"
                id="companyName"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter the company name"
              />
            </div>
          </div>
            )}

            {/* Template File Upload - Always visible */}
            <div>
              <label htmlFor="templateFile" className="block text-sm font-medium text-gray-700 mb-2">
                Document Template (.docx) *
              </label>
              <input
                type="file"
                id="templateFile"
                accept=".docx"
                onChange={handleTemplateFileChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              <div className="text-sm text-gray-600 mt-2 space-y-2">
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="font-medium text-green-800 mb-1">✅ Django/Jinja2 Templates Fully Supported!</p>
                  <p className="text-green-700 text-sm">
                    Using <code className="bg-green-100 px-1 rounded">docxtemplater</code> library which natively supports your template variables: <code className="bg-green-100 px-1 rounded">{'{{ trust_name }}'}</code>, <code className="bg-green-100 px-1 rounded">{'{{ grantor.full_name }}'}</code>, <code className="bg-green-100 px-1 rounded">{'{% for beneficiary in beneficiaries %}'}</code>, <code className="bg-green-100 px-1 rounded">{'{{ asset.asset_name }}'}</code>, and complex filters.
                  </p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="font-medium text-blue-800 mb-1">🎯 Perfect Template Compatibility!</p>
                  <p className="text-blue-700 text-sm">
                    Your templates are automatically converted from Django/Jinja2 syntax to docxtemplater format. Upload your existing .docx files with confidence!
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons - Always visible */}
            <div className="pt-4 space-y-3">
              <button
                type="button"
                onClick={handleGenerateDocument}
                disabled={isGeneratingDoc || !templateFile}
                className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isGeneratingDoc ? 'Generating Document...' : '📄 Generate Trust Document'}
              </button>

              {!useDirectJson && (
                <>
                  <button
                    type="button"
                    onClick={handleEmailGeneration}
                    className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-purple-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors"
                  >
                    📧 Draft Gift Valuation Email
                  </button>
                  
                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                  >
                    📋 Generate JSON
                  </button>
                </>
              )}
            </div>
          </form>

          {/* Email Modal */}
          {showEmailModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Gift Valuation Email Draft</h3>
                    <button
                      onClick={() => setShowEmailModal(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg border mb-4">
                    <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
                      {generateGiftValuationEmail()}
                    </pre>
                  </div>
                  
                  <div className="flex gap-3">
                    <button
                      onClick={copyEmailToClipboard}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                    >
                      Copy to Clipboard
                    </button>
                    <button
                      onClick={() => setShowEmailModal(false)}
                      className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-400 transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* JSON Preview */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Live Data Preview</h3>
            
            {/* Trust Company Import JSON Format */}
            <div className="mb-8">
              <h4 className="text-md font-medium text-gray-800 mb-3">Trust Company Import Format</h4>
              {trustNames.length > 0 && beneficiaries.filter(b => b.trim() !== '').length > 0 ? (
                <div className="space-y-4">
                  {trustNames.map((trustName, index) => {
                    const filteredBeneficiaries = beneficiaries.filter(b => b.trim() !== '');
                    const beneficiary = filteredBeneficiaries[index] || filteredBeneficiaries[0];
                    
                    // Parse grantor name
                    const grantorParsed = parseFullName(grantorName);
                    
                    // Parse beneficiary name
                    const beneficiaryParsed = parseFullName(beneficiary);
                    
                    return (
                      <div key={index} className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <h5 className="text-sm font-medium text-blue-800 mb-2">Trust {index + 1} - Company Import JSON</h5>
                        <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
                          {JSON.stringify({
                            trust_name: trustName || '[Not generated]',
                            
                            people: [
                              // Grantor
                              {
                                full_name: grantorName || '[Not entered]',
                                email: grantorEmail || '[Not entered]',
                                phone: grantorPhone || '[Not entered]',
                                address: {
                                  address_line_1: grantorAddress || '[Not entered]'
                                },
                                is_grantor: true,
                                is_beneficiary: false,
                                is_trustee: false,
                                is_successor_trustee: false,
                                is_administrator: false,
                                is_advisor: false,
                                is_trust_protector: false,
                                is_investment_advisor: false,
                                is_distribution_committee: false
                              },
                              // Beneficiary
                              {
                                full_name: beneficiary || '[Not entered]',
                                email: `${beneficiaryParsed.first_name.toLowerCase() || 'beneficiary'}@example.com`,
                                phone: "+1-555-000-0000",
                                is_grantor: false,
                                is_beneficiary: true,
                                is_trustee: false,
                                is_successor_trustee: false,
                                is_administrator: false,
                                is_advisor: false,
                                is_trust_protector: false,
                                is_investment_advisor: false,
                                is_distribution_committee: false
                              },
                              // Dynasty Trust Company as Trustee
                              {
                                full_name: "Dynasty Trust Company",
                                email: "lpaulus@getdynasty.com",
                                phone: "+1-555-DYNASTY",
                                is_grantor: false,
                                is_beneficiary: false,
                                is_trustee: true,
                                is_successor_trustee: false,
                                is_administrator: false,
                                is_advisor: false,
                                is_trust_protector: false,
                                is_investment_advisor: false,
                                is_distribution_committee: false
                              }
                            ],
                            
                            beneficiary: [
                              {
                                full_name: beneficiary || '[Not entered]',
                                first_name: beneficiaryParsed.first_name || '[Not entered]',
                                last_name: beneficiaryParsed.last_name || '[Not entered]',
                                distribution_percentage: "100.00"
                              }
                            ],

                            assets: [
                              {
                                asset_name: `${companyName || 'Company'} Shares`,
                                asset_description: "Business Interest"
                              }
                            ],
                            
                            allocations: [
                              {
                                person: {
                                  full_name: beneficiary || '[Not entered]'
                                },
                                distribution_percentage: "100.00"
                              }
                            ]
                          }, null, 2)}
                        </pre>
                        <button
                          type="button"
                          onClick={() => copyJsonToClipboard({
                            trust_name: trustName || '[Not generated]',
                            
                            people: [
                              // Grantor
                              {
                                full_name: grantorName || '[Not entered]',
                                email: grantorEmail || '[Not entered]',
                                phone: grantorPhone || '[Not entered]',
                                address: {
                                  address_line_1: grantorAddress || '[Not entered]'
                                },
                                is_grantor: true,
                                is_beneficiary: false,
                                is_trustee: false,
                                is_successor_trustee: false,
                                is_administrator: false,
                                is_advisor: false,
                                is_trust_protector: false,
                                is_investment_advisor: false,
                                is_distribution_committee: false
                              },
                              // Beneficiary
                              {
                                full_name: beneficiary || '[Not entered]',
                                email: `${beneficiaryParsed.first_name.toLowerCase() || 'beneficiary'}@example.com`,
                                phone: "+1-555-000-0000",
                                is_grantor: false,
                                is_beneficiary: true,
                                is_trustee: false,
                                is_successor_trustee: false,
                                is_administrator: false,
                                is_advisor: false,
                                is_trust_protector: false,
                                is_investment_advisor: false,
                                is_distribution_committee: false
                              },
                              // Dynasty Trust Company as Trustee
                              {
                                full_name: "Dynasty Trust Company",
                                email: "lpaulus@getdynasty.com",
                                phone: "+1-555-DYNASTY",
                                is_grantor: false,
                                is_beneficiary: false,
                                is_trustee: true,
                                is_successor_trustee: false,
                                is_administrator: false,
                                is_advisor: false,
                                is_trust_protector: false,
                                is_investment_advisor: false,
                                is_distribution_committee: false
                              }
                            ],
                            
                            beneficiary: [
                              {
                                full_name: beneficiary || '[Not entered]',
                                first_name: beneficiaryParsed.first_name || '[Not entered]',
                                last_name: beneficiaryParsed.last_name || '[Not entered]',
                                distribution_percentage: "100.00"
                              }
                            ],

                            assets: [
                              {
                                asset_name: `${companyName || 'Company'} Shares`,
                                asset_description: "Business Interest"
                              }
                            ],
                            
                            allocations: [
                              {
                                person: {
                                  full_name: beneficiary || '[Not entered]'
                                },
                                distribution_percentage: "100.00"
                              }
                            ]
                          }, `${trustName || 'Trust'} Company Import JSON`)}
                          className="mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                        >
                          Copy Trust {index + 1} JSON
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h5 className="text-sm font-medium text-blue-800 mb-2">No Trusts Generated Yet - Company Import Format</h5>
                  <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
                    {JSON.stringify({
                      trust_name: '[No trust names generated]',
                      people: [
                        {
                          full_name: grantorName || '[Not entered]',
                          email: grantorEmail || '[Not entered]',
                          phone: grantorPhone || '[Not entered]',
                          address: {
                            address_line_1: grantorAddress || '[Not entered]'
                          },
                          is_grantor: true,
                          is_beneficiary: false,
                          is_trustee: false,
                          is_successor_trustee: false,
                          is_administrator: false,
                          is_advisor: false,
                          is_trust_protector: false,
                          is_investment_advisor: false,
                          is_distribution_committee: false
                        },
                        {
                          full_name: '[No beneficiaries entered]',
                          email: 'beneficiary@example.com',
                          phone: '+1-555-000-0000',
                          is_grantor: false,
                          is_beneficiary: true,
                          is_trustee: false,
                          is_successor_trustee: false,
                          is_administrator: false,
                          is_advisor: false,
                          is_trust_protector: false,
                          is_investment_advisor: false,
                          is_distribution_committee: false
                        },
                        {
                          full_name: "Dynasty Trust Company",
                          email: "lpaulus@getdynasty.com", 
                          phone: "+1-555-DYNASTY",
                          is_grantor: false,
                          is_beneficiary: false,
                          is_trustee: true,
                          is_successor_trustee: false,
                          is_administrator: false,
                          is_advisor: false,
                          is_trust_protector: false,
                          is_investment_advisor: false,
                          is_distribution_committee: false
                        }
                      ],
                      beneficiary: [
                        {
                          full_name: '[No beneficiaries entered]',
                          first_name: '[Not entered]',
                          last_name: '[Not entered]', 
                          distribution_percentage: "100.00"
                        }
                      ],
                      assets: [
                        {
                          asset_name: `${companyName || 'Company'} Shares`,
                          asset_description: "Business Interest"
                        }
                      ],
                      allocations: [
                        {
                          person: {
                            full_name: '[No beneficiaries entered]'
                          },
                          distribution_percentage: "100.00"
                        }
                      ],
                      message: 'Enter grantor name and beneficiaries to generate trust JSON'
                    }, null, 2)}
                  </pre>
                  <button
                    type="button"
                    onClick={() => copyJsonToClipboard({
                      trust_name: '[No trust names generated]',
                      people: [
                        {
                          full_name: grantorName || '[Not entered]',
                          email: grantorEmail || '[Not entered]',
                          phone: grantorPhone || '[Not entered]',
                          address: {
                            address_line_1: grantorAddress || '[Not entered]'
                          },
                          is_grantor: true,
                          is_beneficiary: false,
                          is_trustee: false,
                          is_successor_trustee: false,
                          is_administrator: false,
                          is_advisor: false,
                          is_trust_protector: false,
                          is_investment_advisor: false,
                          is_distribution_committee: false
                        },
                        {
                          full_name: '[No beneficiaries entered]',
                          email: 'beneficiary@example.com',
                          phone: '+1-555-000-0000',
                          is_grantor: false,
                          is_beneficiary: true,
                          is_trustee: false,
                          is_successor_trustee: false,
                          is_administrator: false,
                          is_advisor: false,
                          is_trust_protector: false,
                          is_investment_advisor: false,
                          is_distribution_committee: false
                        },
                        {
                          full_name: "Dynasty Trust Company",
                          email: "lpaulus@getdynasty.com", 
                          phone: "+1-555-DYNASTY",
                          is_grantor: false,
                          is_beneficiary: false,
                          is_trustee: true,
                          is_successor_trustee: false,
                          is_administrator: false,
                          is_advisor: false,
                          is_trust_protector: false,
                          is_investment_advisor: false,
                          is_distribution_committee: false
                        }
                      ],
                      beneficiary: [
                        {
                          full_name: '[No beneficiaries entered]',
                          first_name: '[Not entered]',
                          last_name: '[Not entered]', 
                          distribution_percentage: "100.00"
                        }
                      ],
                      assets: [
                        {
                          asset_name: `${companyName || 'Company'} Shares`,
                          asset_description: "Business Interest"
                        }
                      ],
                      allocations: [
                        {
                          person: {
                            full_name: '[No beneficiaries entered]'
                          },
                          distribution_percentage: "100.00"
                        }
                      ],
                      message: 'Enter grantor name and beneficiaries to generate trust JSON'
                    }, 'No Trusts Generated JSON')}
                    className="mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                  >
                    Copy No Trusts JSON
                  </button>
                </div>
              )}
            </div>

            {/* Original JSON Format */}
            <div>
              <h4 className="text-md font-medium text-gray-800 mb-3">Original Format</h4>
              {/* Show individual JSON for each trust */}
              {trustNames.length > 0 && beneficiaries.filter(b => b.trim() !== '').length > 0 ? (
                <div className="space-y-4">
                  {trustNames.map((trustName, index) => {
                    const filteredBeneficiaries = beneficiaries.filter(b => b.trim() !== '');
                    const beneficiary = filteredBeneficiaries[index] || filteredBeneficiaries[0];
                    
                    // Parse grantor name
                    const grantorParsed = parseFullName(grantorName);
                    
                    // Parse beneficiary name
                    const beneficiaryParsed = parseFullName(beneficiary);
                    
                    return (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg border">
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Trust {index + 1} JSON</h5>
                        <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
                          {JSON.stringify({
                            trust_name: trustName || '[Not generated]',
                            grantor: {
                              full_name: grantorName || '[Not entered]',
                              first_name: grantorParsed.first_name || '[Not entered]',
                              last_name: grantorParsed.last_name || '[Not entered]',
                              email: grantorEmail || '[Not entered]',
                              phone: grantorPhone || '[Not entered]',
                              address: {
                                address1: grantorAddress || '[Not entered]'
                              }
                            },
                            beneficiary: [
                              {
                                full_name: beneficiary || '[Not entered]',
                                first_name: beneficiaryParsed.first_name || '[Not entered]',
                                last_name: beneficiaryParsed.last_name || '[Not entered]',
                                distribution_percentage: "100.00"
                              }
                            ],
                            assets: [
                              {
                                asset_name: `${companyName || 'Company'} Shares`,
                                asset_description: "Business Interest"
                              }
                            ],
                            company_name: companyName || '[Not entered]',
                            trust_number: index + 1,
                            timestamp: new Date().toISOString()
                          }, null, 2)}
                        </pre>
                        <button
                          type="button"
                          onClick={() => copyJsonToClipboard({
                            trust_name: trustName || '[Not generated]',
                            grantor: {
                              full_name: grantorName || '[Not entered]',
                              first_name: grantorParsed.first_name || '[Not entered]',
                              last_name: grantorParsed.last_name || '[Not entered]',
                              email: grantorEmail || '[Not entered]',
                              phone: grantorPhone || '[Not entered]',
                              address: {
                                address1: grantorAddress || '[Not entered]'
                              }
                            },
                            beneficiary: [
                              {
                                full_name: beneficiary || '[Not entered]',
                                first_name: beneficiaryParsed.first_name || '[Not entered]',
                                last_name: beneficiaryParsed.last_name || '[Not entered]',
                                distribution_percentage: "100.00"
                              }
                            ],
                            assets: [
                              {
                                asset_name: `${companyName || 'Company'} Shares`,
                                asset_description: "Business Interest"
                              }
                            ],
                            company_name: companyName || '[Not entered]',
                            trust_number: index + 1,
                            timestamp: new Date().toISOString()
                          }, `${trustName || 'Trust'} Original JSON`)}
                          className="mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                        >
                          Copy Trust {index + 1} JSON
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                // Show placeholder when no trusts are generated
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">No Trusts Generated Yet</h5>
                  <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
                    {JSON.stringify({
                      trust_name: '[No trust names generated]',
                      grantor: {
                        full_name: grantorName || '[Not entered]',
                        first_name: '[Not entered]',
                        last_name: '[Not entered]',
                        email: grantorEmail || '[Not entered]',
                        phone: grantorPhone || '[Not entered]',
                        address: {
                          address1: grantorAddress || '[Not entered]'
                        }
                      },
                      beneficiary: [
                        {
                          full_name: '[No beneficiaries entered]',
                          first_name: '[Not entered]',
                          last_name: '[Not entered]', 
                          distribution_percentage: "100.00"
                        }
                      ],
                      assets: [
                        {
                          asset_name: `${companyName || 'Company'} Shares`,
                          asset_description: "Business Interest"
                        }
                      ],
                      message: 'Enter grantor name and beneficiaries to generate trust JSON',
                      timestamp: new Date().toISOString()
                    }, null, 2)}
                  </pre>
                  <button
                    type="button"
                    onClick={() => copyJsonToClipboard({
                      trust_name: '[No trust names generated]',
                      grantor: {
                        full_name: grantorName || '[Not entered]',
                        first_name: '[Not entered]',
                        last_name: '[Not entered]',
                        email: grantorEmail || '[Not entered]',
                        phone: grantorPhone || '[Not entered]',
                        address: {
                          address1: grantorAddress || '[Not entered]'
                        }
                      },
                      beneficiary: [
                        {
                          full_name: '[No beneficiaries entered]',
                          first_name: '[Not entered]',
                          last_name: '[Not entered]', 
                          distribution_percentage: "100.00"
                        }
                      ],
                      assets: [
                        {
                          asset_name: `${companyName || 'Company'} Shares`,
                          asset_description: "Business Interest"
                        }
                      ],
                      message: 'Enter grantor name and beneficiaries to generate trust JSON',
                      timestamp: new Date().toISOString()
                    }, 'No Trusts Generated JSON')}
                    className="mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                  >
                    Copy No Trusts JSON
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 