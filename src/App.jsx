import React, { useState, useMemo } from 'react';

// Helper utility to convert numbers to Indian Rupees text string
function numberToIndianWords(num) {
  if (num === 0) return 'Rupees Zero Only';
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const g = (n) => {
    if (n < 20) return a[n];
    return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
  };

  const chunk = (n, suffix) => {
    if (n === 0) return '';
    return g(n) + suffix + ' ';
  };

  let intPart = Math.floor(num);
  let words = '';
  
  if (intPart >= 10000000) {
    words += chunk(Math.floor(intPart / 10000000), 'Crore');
    intPart %= 10000000;
  }
  if (intPart >= 100000) {
    words += chunk(Math.floor(intPart / 100000), 'Lakh');
    intPart %= 100000;
  }
  if (intPart >= 1000) {
    words += chunk(Math.floor(intPart / 1000), 'Thousand');
    intPart %= 1000;
  }
  if (intPart >= 100) {
    words += chunk(Math.floor(intPart / 100), 'Hundred');
    intPart %= 100;
  }
  if (intPart > 0) {
    words += g(intPart);
  }

  return 'Rupees ' + words.trim() + ' Only';
}

export default function TaxInvoiceGenerator() {
  // 1. CONSTANTS (Pulled securely from the .env file)
  const MY_COMPANY = {
    name: import.meta.env.VITE_COMPANY_NAME || "COMPANY NAME",
    address: import.meta.env.VITE_COMPANY_ADDRESS || "Company Address Details",
    gstin: import.meta.env.VITE_COMPANY_GSTIN || "GSTIN",
    mobile: import.meta.env.VITE_COMPANY_MOBILE || "",
    off: import.meta.env.VITE_COMPANY_OFF || "",
    email: import.meta.env.VITE_COMPANY_EMAIL || "",
    bankName: import.meta.env.VITE_BANK_NAME || "Bank Name",
    branch: import.meta.env.VITE_BANK_BRANCH || "Branch",
    accountNumber: import.meta.env.VITE_BANK_ACCOUNT_NUMBER || "A/C Number",
    ifsc: import.meta.env.VITE_BANK_IFSC || "IFSC Code"
  };

  // 2. DYNAMIC INPUT STATE
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [eWayBillNo, setEWayBillNo] = useState('');
  const [poNoDate, setPoNoDate] = useState('');
  const [despatchedPerLorry, setDespatchedPerLorry] = useState('');
  const [dnNo, setDnNo] = useState('');
  const [dnDated, setDnDated] = useState('');
  const [mFrom, setMFrom] = useState('Mettur Dam R.S');
  const [mTo, setMTo] = useState('');
  
  const [consigneeName, setConsigneeName] = useState('');
  const [consigneeAddress, setConsigneeAddress] = useState('');
  const [buyerGSTIN, setBuyerGSTIN] = useState('');
  const [stateCode, setStateCode] = useState('');

  // Table items state
  const [items, setItems] = useState([
    { particulars: '', hsnCode: '', quantity: 0, rate: 0 }
  ]);

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    updatedItems[index][field] = value;
    setItems(updatedItems);
  };

  const addItemRow = () => {
    setItems([...items, { particulars: '', hsnCode: '', quantity: 0, rate: 0 }]);
  };

  const removeItemRow = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  // 3. MATHEMATICAL CALCULATIONS
  const totals = useMemo(() => {
    const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    const igstAmount = totalAmount * 0.05; 
    const grandTotal = totalAmount + igstAmount;
    return {
      subTotal: totalAmount,
      igst: igstAmount,
      grandTotal: Math.round(grandTotal)
    };
  }, [items]);

  const amountInWords = useMemo(() => {
    return numberToIndianWords(totals.grandTotal);
  }, [totals.grandTotal]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-900 text-gray-100 antialiased print:bg-white print:text-black">
      
      {/* LEFT COMPONENT: DATA INPUT PANEL */}
      <div className="w-full lg:w-2/5 p-6 border-r border-gray-800 space-y-6 overflow-y-auto max-h-screen print:hidden">
        <div className="border-b border-gray-800 pb-3">
          <h1 className="text-xl font-bold text-emerald-400">Tax Invoice Generator</h1>
          <p className="text-xs text-gray-400">Fill the changing details below.</p>
        </div>

        {/* Invoice Metadata */}
        <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700/50 space-y-3">
          <h3 className="text-sm font-semibold text-gray-300">Invoice & Transport Details</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400">Invoice No.</label>
              <input type="text" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={invoiceNo} onChange={e => setInvoiceNo(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-400">Invoice Date</label>
              <input type="date" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400">E Way Bill No.</label>
              <input type="text" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={eWayBillNo} onChange={e => setEWayBillNo(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-400">PO No. & Date</label>
              <input type="text" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={poNoDate} onChange={e => setPoNoDate(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs text-gray-400">Lorry / Vehicle No</label>
              <input type="text" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={despatchedPerLorry} onChange={e => setDespatchedPerLorry(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-400">D.N. No.</label>
              <input type="text" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={dnNo} onChange={e => setDnNo(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-400">D.N. Dated</label>
              <input type="date" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={dnDated} onChange={e => setDnDated(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-gray-400">From Route</label>
              <input type="text" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={mFrom} onChange={e => setMFrom(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-400">To Route</label>
              <input type="text" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={mTo} onChange={e => setMTo(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Consignee Panel */}
        <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700/50 space-y-3">
          <h3 className="text-sm font-semibold text-gray-300">Consignee (Purchased Company)</h3>
          <div>
            <label className="text-xs text-gray-400">Company Name</label>
            <input type="text" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={consigneeName} onChange={e => setConsigneeName(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-gray-400">Full Address</label>
            <textarea className="w-full bg-gray-700 p-2 rounded text-sm mt-1 h-16 focus:outline-emerald-500 text-white" value={consigneeAddress} onChange={e => setConsigneeAddress(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400">GSTIN</label>
              <input type="text" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={buyerGSTIN} onChange={e => setBuyerGSTIN(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-400">State Code</label>
              <input type="text" className="w-full bg-gray-700 p-2 rounded text-sm mt-1 focus:outline-emerald-500 text-white" value={stateCode} onChange={e => setStateCode(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Dynamic Items Panel */}
        <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700/50 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-gray-300">Product Particulars</h3>
            <button type="button" onClick={addItemRow} className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded">
              + Add Item
            </button>
          </div>
          
          {items.map((item, index) => (
            <div key={index} className="p-3 bg-gray-900 rounded-lg space-y-2 border border-gray-700">
              <div className="flex justify-between items-center">
                <span className="text-xs text-emerald-400 font-bold">Item #{index + 1}</span>
                {items.length > 1 && (
                  <button type="button" onClick={() => removeItemRow(index)} className="text-xs text-red-400 hover:text-red-500">Remove</button>
                )}
              </div>
              <div>
                <input type="text" placeholder="Particulars Description" className="w-full bg-gray-700 p-1.5 rounded text-xs text-white" value={item.particulars} onChange={e => handleItemChange(index, 'particulars', e.target.value)} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input type="text" placeholder="HSN Code" className="w-full bg-gray-700 p-1.5 rounded text-xs text-white" value={item.hsnCode} onChange={e => handleItemChange(index, 'hsnCode', e.target.value)} />
                <input type="number" placeholder="Qty" className="w-full bg-gray-700 p-1.5 rounded text-xs text-white" value={item.quantity || ''} onChange={e => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)} />
                <input type="number" placeholder="Rate" className="w-full bg-gray-700 p-1.5 rounded text-xs text-white" value={item.rate || ''} onChange={e => handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)} />
              </div>
            </div>
          ))}
        </div>

        <button onClick={handlePrint} className="w-full bg-emerald-500 hover:bg-emerald-600 text-gray-900 font-bold py-3 px-4 rounded-xl shadow-lg text-center">
          Print / Download Bill PDF
        </button>
      </div>

      {/* RIGHT COMPONENT: PREVIEW */}
      <div className="w-full lg:w-3/5 p-4 bg-gray-800 flex justify-center items-start overflow-y-auto max-h-screen print:w-full print:p-0 print:bg-white print:max-h-none">
        <div id="invoice-print-frame" className="w-[210mm] min-h-[297mm] bg-white text-black p-6 border-2 border-black font-serif shadow-2xl relative text-xs print:shadow-none print:border-2 print:border-black print:p-4">
          
          {/* TOP HEADER LINES */}
          <div className="flex justify-between items-start border-b border-black pb-1">
            <div><p className="font-sans font-bold text-[11px]">GSTIN : {MY_COMPANY.gstin}</p></div>
            <div className="text-center"><h1 className="text-lg font-bold tracking-wider underline">TAX INVOICE</h1></div>
            <div className="text-right text-[10px] font-sans leading-tight">
              <p><span className="font-semibold">Mobile :</span> {MY_COMPANY.mobile}</p>
              <p><span className="font-semibold">Off :</span> {MY_COMPANY.off}</p>
              <p><span className="font-semibold">Email :</span> {MY_COMPANY.email}</p>
            </div>
          </div>

          {/* MAIN BRAND BLOCK */}
          <div className="text-center my-2">
            <h2 className="text-xl font-bold tracking-wide uppercase font-sans">{MY_COMPANY.name}</h2>
            <p className="text-[11px] max-w-xl mx-auto leading-tight font-sans">{MY_COMPANY.address}</p>
          </div>

          {/* METADATA CONTAINER PANEL - FIXED OUTER CELL WITH ENCLOSED LINES */}
          <div className="grid grid-cols-2 border border-black text-[11px] w-full">
            <div className="border-r border-black p-2 space-y-1">
              <p><span className="font-bold">Invoice No. :</span> <span className="font-sans font-bold text-sm">{invoiceNo || '—'}</span></p>
              <p><span className="font-bold">Invoice Date :</span> <span className="font-sans">{invoiceDate ? new Date(invoiceDate).toLocaleDateString('en-IN') : '—'}</span></p>
              <p><span className="font-bold">E Way Bill No:</span> <span className="font-sans font-medium">{eWayBillNo || '—'}</span></p>
            </div>
            <div className="p-2 space-y-1">
              <p><span className="font-bold">PO No. & Date :</span> <span className="font-sans">{poNoDate || '—'}</span></p>
              <p><span className="font-bold">Despatched Per Lorry :</span> <span className="font-sans font-semibold uppercase">{despatchedPerLorry || '—'}</span></p>
              <div className="flex justify-between">
                <p><span className="font-bold">D.N. No. :</span> <span className="font-sans">{dnNo || '—'}</span></p>
                <p><span className="font-bold">Dated :</span> <span className="font-sans">{dnDated ? new Date(dnDated).toLocaleDateString('en-IN') : '—'}</span></p>
              </div>
              <p><span className="font-bold">From :</span> <span className="font-sans font-semibold">{mFrom}</span> <span className="font-bold">To :</span> <span className="font-sans font-semibold uppercase">{mTo || '—'}</span></p>
            </div>
          </div>

          {/* CONSIGNEE BOX GRID */}
          <div className="border-x border-b border-black p-2 min-h-[95px] text-[11px] w-full">
            <span className="font-bold block underline mb-1">Consignee Name & Address :</span>
            <div className="pl-2 font-sans space-y-0.5">
              <p className="font-bold text-sm uppercase tracking-wide">{consigneeName || '—'}</p>
              <p className="whitespace-pre-wrap text-xs max-w-xl leading-tight">{consigneeAddress || '—'}</p>
              <div className="pt-2 flex items-center gap-12 font-serif">
                <p><span className="font-bold">GSTIN :</span> <span className="font-sans font-bold tracking-wider">{buyerGSTIN || '—'}</span></p>
                <p><span className="font-bold">State Code :</span> <span className="font-sans font-medium">{stateCode || '—'}</span></p>
              </div>
            </div>
          </div>

          {/* LINE ITEMS CONTAINER - ADDED EXPLICIT BORDER COLLAPSE WITH SPECIFIC CELL STRIPS */}
          <table className="w-full border-x border-b border-black text-[11px] text-center border-collapse table-layout-fixed">
            <thead>
              <tr className="border-b border-black font-bold h-7 bg-gray-50 print:bg-transparent">
                <th style={{ width: '8%' }} className="border-r border-black">SL. NO.</th>
                <th style={{ width: '45%' }} className="border-r border-black">PARTICULARS</th>
                <th style={{ width: '12%' }} className="border-r border-black">HSN CODE</th>
                <th style={{ width: '11%' }} className="border-r border-black">QUANTITY</th>
                <th style={{ width: '12%' }} className="border-r border-black">RATE PER MT/KG.</th>
                <th style={{ width: '12%' }} className="p-0 m-0">AMOUNT RS.</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx} className="h-8 border-b border-gray-100 last:border-b-0">
                  <td className="border-r border-black font-sans">{idx + 1}.</td>
                  <td className="border-r border-black text-left px-2 font-sans font-bold tracking-wide uppercase">{item.particulars || '—'}</td>
                  <td className="border-r border-black font-sans uppercase">{item.hsnCode || '—'}</td>
                  <td className="border-r border-black font-sans">{item.quantity || 0}</td>
                  <td className="border-r border-black font-sans">₹{(item.rate).toFixed(2)}</td>
                  <td className="font-sans font-semibold text-right pr-2">₹{(item.quantity * item.rate).toFixed(2)}</td>
                </tr>
              ))}
              
              {/* Layout Spacers - Keeping borders running straight down even if table is short */}
              {items.length < 6 && Array.from({ length: 6 - items.length }).map((_, i) => (
                <tr key={`spacer-${i}`} className="h-8 border-b border-gray-100 last:border-b-0">
                  <td className="border-r border-black"></td>
                  <td className="border-r border-black"></td>
                  <td className="border-r border-black"></td>
                  <td className="border-r border-black"></td>
                  <td className="border-r border-black"></td>
                  <td></td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* TOTALS AND BREAKDOWN AREA */}
          <div className="grid grid-cols-12 border-x border-b border-black min-h-[110px] text-[11px] w-full">
            <div className="col-span-7 p-2 border-r border-black flex flex-col justify-between">
              <div>
                <span className="font-bold underline block">Rupees :</span>
                <p className="italic font-sans font-medium text-[11px] mt-1 pl-1 text-gray-800 uppercase leading-relaxed">
                  {amountInWords}
                </p>
              </div>
            </div>

            <div className="col-span-5 font-sans divide-y divide-black text-right">
              <div className="grid grid-cols-2 h-7 items-center pr-2">
                <span className="font-serif font-bold">TOTAL</span>
                <span className="font-semibold">₹{totals.subTotal.toFixed(2)}</span>
              </div>
              <div className="grid grid-cols-2 h-6 items-center pr-2 text-gray-400">
                <span className="font-serif text-xs">CGST @</span>
                <span>—</span>
              </div>
              <div className="grid grid-cols-2 h-6 items-center pr-2 text-gray-400">
                <span className="font-serif text-xs">SGST @</span>
                <span>—</span>
              </div>
              <div className="grid grid-cols-2 h-7 items-center pr-2 bg-gray-50 print:bg-transparent">
                <span className="font-serif font-bold">IGST @ &nbsp;&nbsp;5 %</span>
                <span className="font-semibold">₹{totals.igst.toFixed(2)}</span>
              </div>
              <div className="grid grid-cols-2 h-8 items-center pr-2 font-bold text-sm bg-gray-100 print:bg-transparent">
                <span className="font-serif">GRAND TOTAL</span>
                <span className="text-black text-sm">₹{totals.grandTotal.toLocaleString('en-IN')}.00</span>
              </div>
            </div>
          </div>

          {/* FOOTER BANK & SIGNATURE CORES */}
          <div className="grid grid-cols-2 border-x border-b border-black text-[11px] w-full">
            <div className="p-2 border-r border-black space-y-0.5 font-sans">
              <h4 className="font-serif font-bold text-xs underline mb-1 tracking-wider">BANK DETAILS</h4>
              <p><span className="font-serif font-bold">Bank Name :</span> {MY_COMPANY.bankName}</p>
              <p><span className="font-serif font-bold">Branch :</span> {MY_COMPANY.branch}</p>
              <p><span className="font-serif font-bold">Bank Account Number :</span> <span className="font-bold tracking-wider">{MY_COMPANY.accountNumber}</span></p>
              <p><span className="font-serif font-bold">IFS Code :</span> <span className="font-bold tracking-wider">{MY_COMPANY.ifsc}</span></p>
            </div>

            <div className="p-2 flex flex-col justify-between items-center text-center">
              <span className="font-bold uppercase font-sans tracking-wide text-[10px]">{MY_COMPANY.name}</span>
              <span className="font-bold text-[10px] uppercase tracking-wider pt-12 border-t border-dotted border-gray-400 px-6 font-serif">PROPRIETOR</span>
            </div>
          </div>

        </div>
      </div>

      {/* INJECTED GLOBAL CSS PRINT OVERRIDES */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          #invoice-print-frame, #invoice-print-frame * {
            visibility: visible;
          }
          #invoice-print-frame {
            position: absolute;
            left: 0;
            top: 0;
            width: 210mm;
            height: 297mm;
            border: 2px solid black !important;
            padding: 4mm !important;
            margin: 0 !important;
            box-sizing: border-box;
          }
        }
      `}} />

    </div>
  );
}