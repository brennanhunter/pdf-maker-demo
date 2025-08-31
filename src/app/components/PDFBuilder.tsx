"use client";

import { useState, useRef, useEffect } from "react";

interface FormData {
  transactionType: "request" | "send";
  amount: string;
  address: string;
  primaryColor: string;
  secondaryColor: string;
  logo: string | null;
  fontFamily: string;
  backgroundStyle: "gradient" | "geometric" | "minimal";
}

export default function PDFBuilder() {
  const [formData, setFormData] = useState<FormData>({
    transactionType: "request",
    amount: "",
    address: "",
    primaryColor: "#3B82F6",
    secondaryColor: "#EF4444",
    logo: null,
    fontFamily: '"SF Pro Display", "Segoe UI", system-ui, -apple-system, sans-serif',
    backgroundStyle: "gradient",
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const pdfPreviewRef = useRef<HTMLDivElement>(null);

  // Ensure we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Helper function to convert hex to rgba
  const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  // Helper function to get simple card style
  const getCardStyle = () => {
    return {
      background: '#ffffff',
      border: `2px solid ${hexToRgba(formData.primaryColor, 0.2)}`,
      borderRadius: '16px',
      boxShadow: `0 4px 16px ${hexToRgba(formData.primaryColor, 0.08)}`
    };
  };

  const handleInputChange = (
    field: keyof FormData,
    value: string | File | null
  ) => {
    if (field === "logo" && value instanceof File) {
      // Validate file type
      if (!value.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
      }
      
      // Validate file size (max 5MB)
      if (value.size > 5 * 1024 * 1024) {
        alert('Image file size must be less than 5MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData((prev) => ({
          ...prev,
          logo: e.target?.result as string,
        }));
      };
      reader.onerror = () => {
        alert('Error reading image file.');
      };
      reader.readAsDataURL(value);
    } else {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const generatePDF = async () => {
    if (!pdfPreviewRef.current || !isClient) return;

    setIsGenerating(true);
    try {
      // Dynamic imports for client-side only
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import('jspdf'),
        import('html2canvas')
      ]);

      const canvas = await html2canvas(pdfPreviewRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: pdfPreviewRef.current.scrollWidth,
        height: pdfPreviewRef.current.scrollHeight,
        foreignObjectRendering: false,
      });

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const fileName = `${formData.transactionType}-${formData.amount.replace(/[^a-zA-Z0-9]/g, '') || "document"}-${Date.now()}.pdf`;
      pdf.save(fileName);
      
      alert("PDF generated successfully!");
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert(`Error generating PDF: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const isFormValid = isClient && formData.amount && formData.address;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
      {/* Form Section */}
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
        <div className="flex items-center mb-6">
          <div className="w-3 h-8 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full mr-4"></div>
          <h2 className="text-3xl font-bold text-gray-900">Build Your PDF</h2>
        </div>
        
        <div className="space-y-8">
          {/* Transaction Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-4">
              Transaction Type
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className={`cursor-pointer border-2 rounded-xl p-4 text-center transition-all ${
                formData.transactionType === "request" 
                  ? "border-blue-500 bg-blue-50 text-blue-700" 
                  : "border-gray-200 hover:border-gray-300"
              }`}>
                <input
                  type="radio"
                  value="request"
                  checked={formData.transactionType === "request"}
                  onChange={(e) => handleInputChange("transactionType", e.target.value)}
                  className="sr-only"
                />
                <div className="font-semibold">💰 Request Money</div>
              </label>
              <label className={`cursor-pointer border-2 rounded-xl p-4 text-center transition-all ${
                formData.transactionType === "send" 
                  ? "border-green-500 bg-green-50 text-green-700" 
                  : "border-gray-200 hover:border-gray-300"
              }`}>
                <input
                  type="radio"
                  value="send"
                  checked={formData.transactionType === "send"}
                  onChange={(e) => handleInputChange("transactionType", e.target.value)}
                  className="sr-only"
                />
                <div className="font-semibold">💸 Send Money</div>
              </label>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">$</span>
              <input
                type="text"
                value={formData.amount}
                onChange={(e) => handleInputChange("amount", e.target.value)}
                placeholder="100.00"
                className="w-full pl-8 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-lg font-medium"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Address
            </label>
            <textarea
              value={formData.address}
              onChange={(e) => handleInputChange("address", e.target.value)}
              placeholder="Enter recipient or sender address..."
              rows={4}
              className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all resize-none"
            />
          </div>

          {/* Logo Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Logo Upload (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-gray-400 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleInputChange("logo", e.target.files?.[0] || null)}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              <p className="text-xs text-gray-500 mt-2">PNG, JPG up to 5MB</p>
            </div>
            {formData.logo && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <img src={formData.logo} alt="Logo preview" className="h-12 w-auto mx-auto" />
              </div>
            )}
          </div>

          {/* Colors */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Primary Color
              </label>
              <div className="relative">
                <input
                  type="color"
                  value={formData.primaryColor}
                  onChange={(e) => handleInputChange("primaryColor", e.target.value)}
                  className="w-full h-14 border-2 border-gray-200 rounded-xl cursor-pointer"
                />
                <div className="absolute inset-2 rounded-lg pointer-events-none" style={{ backgroundColor: formData.primaryColor }}></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">{formData.primaryColor}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Secondary Color
              </label>
              <div className="relative">
                <input
                  type="color"
                  value={formData.secondaryColor}
                  onChange={(e) => handleInputChange("secondaryColor", e.target.value)}
                  className="w-full h-14 border-2 border-gray-200 rounded-xl cursor-pointer"
                />
                <div className="absolute inset-2 rounded-lg pointer-events-none" style={{ backgroundColor: formData.secondaryColor }}></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">{formData.secondaryColor}</p>
            </div>
          </div>

          {/* Font Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Font Style
            </label>
            <select
              value={formData.fontFamily}
              onChange={(e) => handleInputChange("fontFamily", e.target.value)}
              className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium text-lg"
            >
              <option value='"SF Pro Display", "Segoe UI", system-ui, -apple-system, sans-serif'>SF Pro Display (Modern)</option>
              <option value='"Times New Roman", Times, serif'>Times New Roman (Classic)</option>
              <option value='"Helvetica Neue", Helvetica, Arial, sans-serif'>Helvetica (Clean)</option>
              <option value='"Georgia", serif'>Georgia (Elegant)</option>
              <option value='"Courier New", Courier, monospace'>Courier New (Typewriter)</option>
              <option value='"Comic Sans MS", cursive'>Comic Sans (Playful)</option>
              <option value='"Impact", sans-serif'>Impact (Bold)</option>
              <option value='"Trebuchet MS", sans-serif'>Trebuchet MS (Friendly)</option>
              <option value='"Palatino", serif'>Palatino (Sophisticated)</option>
              <option value='"Tahoma", sans-serif'>Tahoma (Professional)</option>
            </select>
          </div>

          {/* Background Style */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-4">
              Background Style
            </label>
            <div className="grid grid-cols-3 gap-4">
              <label className={`cursor-pointer border-2 rounded-xl p-4 text-center transition-all ${
                formData.backgroundStyle === "gradient" 
                  ? "border-purple-500 bg-purple-50 text-purple-700" 
                  : "border-gray-200 hover:border-gray-300"
              }`}>
                <input
                  type="radio"
                  value="gradient"
                  checked={formData.backgroundStyle === "gradient"}
                  onChange={(e) => handleInputChange("backgroundStyle", e.target.value)}
                  className="sr-only"
                />
                <div className="font-semibold">🌈 Gradient</div>
              </label>
              <label className={`cursor-pointer border-2 rounded-xl p-4 text-center transition-all ${
                formData.backgroundStyle === "geometric" 
                  ? "border-orange-500 bg-orange-50 text-orange-700" 
                  : "border-gray-200 hover:border-gray-300"
              }`}>
                <input
                  type="radio"
                  value="geometric"
                  checked={formData.backgroundStyle === "geometric"}
                  onChange={(e) => handleInputChange("backgroundStyle", e.target.value)}
                  className="sr-only"
                />
                <div className="font-semibold">🔷 Geometric</div>
              </label>
              <label className={`cursor-pointer border-2 rounded-xl p-4 text-center transition-all ${
                formData.backgroundStyle === "minimal" 
                  ? "border-gray-500 bg-gray-50 text-gray-700" 
                  : "border-gray-200 hover:border-gray-300"
              }`}>
                <input
                  type="radio"
                  value="minimal"
                  checked={formData.backgroundStyle === "minimal"}
                  onChange={(e) => handleInputChange("backgroundStyle", e.target.value)}
                  className="sr-only"
                />
                <div className="font-semibold">⚪ Minimal</div>
              </label>
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={generatePDF}
            disabled={!isFormValid || isGenerating}
            className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all transform ${
              isFormValid && !isGenerating
                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 hover:scale-105 shadow-lg hover:shadow-xl"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            {isGenerating ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Generating PDF...
              </div>
            ) : (
              "✨ Generate PDF"
            )}
          </button>
        </div>
      </div>

      {/* Preview Section */}
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-3 h-8 bg-gradient-to-b from-green-500 to-blue-600 rounded-full mr-4"></div>
            <h2 className="text-3xl font-bold text-gray-900">PDF Preview</h2>
          </div>
          <div className="text-sm text-gray-500">Live Preview</div>
        </div>
        
        <div 
          ref={pdfPreviewRef}
          style={{
            border: '2px solid #E5E7EB',
            borderRadius: '16px',
            padding: '0',
            minHeight: '600px',
            maxHeight: '800px',
            backgroundColor: '#ffffff',
            color: '#000000',
            fontFamily: formData.fontFamily,
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          <div style={{ padding: '24px', position: 'relative', zIndex: 1 }}>
            {/* Header with Logo */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              {formData.logo && (
                <div style={{
                  padding: '12px',
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '16px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.1)'
                }}>
                  <img 
                    src={formData.logo} 
                    alt="Logo" 
                    style={{ height: '48px', width: 'auto', objectFit: 'contain' }}
                  />
                </div>
              )}
              <div 
                style={{
                  background: `linear-gradient(135deg, ${formData.primaryColor}, ${formData.secondaryColor})`,
                  color: '#ffffff',
                  padding: '12px 24px',
                  borderRadius: '50px',
                  fontWeight: '800',
                  fontSize: '12px',
                  letterSpacing: '1px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                  textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                  border: '2px solid rgba(255,255,255,0.2)'
                }}
              >
                {formData.transactionType === "request" ? "💰 PAYMENT REQUEST" : "💸 PAYMENT SENT"}
              </div>
            </div>

            {/* Main Content with Clean Design */}
            <div style={{ 
              textAlign: 'center', 
              marginBottom: '24px',
              ...getCardStyle(),
              padding: '32px 24px'
            }}>
              <div style={{
                fontSize: '32px',
                fontWeight: '900',
                marginBottom: '16px',
                margin: '0 0 16px 0',
                lineHeight: '1.1',
                letterSpacing: '-1px',
                color: formData.primaryColor,
                textShadow: `2px 2px 4px ${hexToRgba(formData.secondaryColor, 0.3)}`
              }}>
                {formData.transactionType === "request" ? "Payment Request" : "Payment Confirmation"}
              </div>
              
              {formData.amount && (
                <div style={{
                  position: 'relative',
                  display: 'inline-block',
                  marginTop: '12px'
                }}>
                  <div 
                    style={{ 
                      fontSize: '56px',
                      fontWeight: '900',
                      margin: '0',
                      letterSpacing: '-2px',
                      position: 'relative',
                      zIndex: 2,
                      color: formData.secondaryColor,
                      textShadow: `2px 2px 4px ${hexToRgba(formData.primaryColor, 0.3)}`
                    }}
                  >
                    ${formData.amount}
                  </div>
                  <div style={{
                    position: 'absolute',
                    top: '3px',
                    left: '3px',
                    fontSize: '56px',
                    fontWeight: '900',
                    color: 'rgba(0,0,0,0.05)',
                    zIndex: 1,
                    letterSpacing: '-2px'
                  }}>
                    ${formData.amount}
                  </div>
                </div>
              )}
            </div>

            {/* Details Section with Modern Cards */}
            <div style={{ marginBottom: '20px', display: 'grid', gap: '12px' }}>
              <div 
                style={{ 
                  background: `linear-gradient(135deg, ${hexToRgba(formData.primaryColor, 0.1)}, ${hexToRgba(formData.primaryColor, 0.05)})`,
                  padding: '16px',
                  borderRadius: '16px',
                  border: `2px solid ${hexToRgba(formData.primaryColor, 0.2)}`,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  right: '0',
                  height: '3px',
                  background: `linear-gradient(90deg, ${formData.primaryColor}, ${formData.secondaryColor})`
                }}></div>
                <h3 style={{ 
                  fontWeight: '700', 
                  color: '#1f2937', 
                  marginBottom: '8px', 
                  margin: '0 0 8px 0', 
                  fontSize: '14px',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }}>
                  📋 Transaction Type
                </h3>
                <p style={{ 
                  fontSize: '18px', 
                  textTransform: 'capitalize', 
                  margin: '0', 
                  fontWeight: '600',
                  color: formData.primaryColor
                }}>
                  {formData.transactionType} Money
                </p>
              </div>

              {formData.address && (
                <div 
                  style={{ 
                    background: `linear-gradient(135deg, ${hexToRgba(formData.secondaryColor, 0.1)}, ${hexToRgba(formData.secondaryColor, 0.05)})`,
                    padding: '16px',
                    borderRadius: '16px',
                    border: `2px solid ${hexToRgba(formData.secondaryColor, 0.2)}`,
                    boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: '0',
                    left: '0',
                    right: '0',
                    height: '3px',
                    background: `linear-gradient(90deg, ${formData.secondaryColor}, ${formData.primaryColor})`
                  }}></div>
                  <h3 style={{ 
                    fontWeight: '700', 
                    color: '#1f2937', 
                    marginBottom: '8px', 
                    margin: '0 0 8px 0', 
                    fontSize: '14px',
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase'
                  }}>
                    📍 Address
                  </h3>
                  <p style={{ 
                    fontSize: '16px', 
                    margin: '0', 
                    lineHeight: '1.4',
                    fontWeight: '500',
                    color: '#374151'
                  }}>
                    {formData.address}
                  </p>
                </div>
              )}

              <div 
                style={{ 
                  background: `linear-gradient(135deg, ${hexToRgba(formData.primaryColor, 0.1)}, ${hexToRgba(formData.primaryColor, 0.05)})`,
                  padding: '16px',
                  borderRadius: '16px',
                  border: `2px solid ${hexToRgba(formData.primaryColor, 0.2)}`,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  right: '0',
                  height: '3px',
                  background: `linear-gradient(90deg, ${formData.primaryColor}, ${formData.secondaryColor})`
                }}></div>
                <h3 style={{ 
                  fontWeight: '700', 
                  color: '#1f2937', 
                  marginBottom: '8px', 
                  margin: '0 0 8px 0', 
                  fontSize: '14px',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }}>
                  📅 Generated On
                </h3>
                <p style={{ 
                  fontSize: '16px', 
                  margin: '0',
                  fontWeight: '500',
                  color: '#374151'
                }}>
                  {new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>

            {/* Footer with Simple Design */}
            <div style={{ 
              marginTop: '20px', 
              paddingTop: '16px', 
              borderTop: `2px solid ${formData.primaryColor}`,
              textAlign: 'center'
            }}>
              <div style={{
                color: formData.primaryColor,
                fontSize: '12px',
                fontWeight: '600',
                letterSpacing: '0.5px',
                margin: '0'
              }}>
                ✨ GENERATED BY PDF BUILDER DEMO ✨
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
