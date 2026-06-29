import React, { useRef, useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { Printer, ArrowLeft, Award, Droplet } from "lucide-react";

const Certificate = () => {
  const { userData } = useOutletContext();
  const navigate = useNavigate();
  const printRef = useRef(null);
  const [canPrint, setCanPrint] = useState(false);

  useEffect(() => {
    // Check if the user has any donations to their name
    if (userData && userData.totalDonations > 0) {
      setCanPrint(true);
    }
  }, [userData]);

  const handlePrint = () => {
    window.print();
  };

  if (!userData) return null;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Non-printable UI */}
      <div className="mb-6 print:hidden flex justify-between items-center">
        <button 
          onClick={() => navigate("/donor")}
          className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>
        <button
          onClick={handlePrint}
          disabled={!canPrint}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg transition-colors font-medium"
        >
          <Printer className="w-5 h-5" />
          {canPrint ? "Print Certificate" : "No Donations Yet"}
        </button>
      </div>

      {!canPrint && (
        <div className="print:hidden bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-xl mb-6">
          You need to complete at least one blood donation to generate a certificate. Schedule a donation from your dashboard!
        </div>
      )}

      {/* Printable Certificate Area */}
      {canPrint && (
        <div 
          ref={printRef}
          className="bg-white border-[12px] border-double border-red-800 p-12 text-center relative overflow-hidden print:w-[1000px] print:h-[700px] print:m-0 print:border-[16px] print:shadow-none shadow-2xl"
          style={{ minHeight: '600px' }}
        >
          {/* Background Watermark */}
          <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
            <Droplet className="w-96 h-96 text-red-900" />
          </div>

          <div className="relative z-10 h-full flex flex-col justify-between">
            <div>
              <div className="flex justify-center mb-6">
                <div className="bg-red-100 p-4 rounded-full">
                  <Award className="w-16 h-16 text-red-600" />
                </div>
              </div>
              
              <h1 className="text-5xl font-serif font-bold text-gray-800 mb-4 uppercase tracking-widest">
                Certificate of Appreciation
              </h1>
              <p className="text-xl text-gray-600 italic mb-12">
                This certificate is proudly presented to
              </p>
              
              <h2 className="text-4xl font-bold text-red-700 mb-6 border-b-2 border-red-200 inline-block px-12 pb-2">
                {userData.fullName || userData.name}
              </h2>
              
              <p className="text-lg text-gray-700 max-w-2xl mx-auto leading-relaxed">
                In recognition of your noble contribution and life-saving act of donating blood. 
                Your selfless service to humanity is greatly appreciated. You have made a difference 
                in the lives of others and serve as an inspiration to our community.
              </p>
            </div>

            <div className="mt-16 flex justify-between items-end px-12">
              <div className="text-center">
                <div className="border-b border-gray-400 w-48 mb-2 pb-1">
                  <span className="font-semibold text-gray-800">{new Date().toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-gray-500 uppercase tracking-wide">Date of Issue</p>
              </div>

              <div className="text-center">
                <div className="border-b border-gray-400 w-48 mb-2">
                  <div className="font-serif italic text-2xl text-red-800 mb-1">BBMS</div>
                </div>
                <p className="text-sm text-gray-500 uppercase tracking-wide">Authorized Signature</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSS for printing */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:hidden {
            display: none !important;
          }
          .max-w-4xl {
            max-width: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          #root > div > div > main {
            margin: 0 !important;
            padding: 0 !important;
          }
          [ref="printRef"], [ref="printRef"] * {
            visibility: visible;
          }
          [ref="printRef"] {
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            width: 100vw;
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
};

export default Certificate;
