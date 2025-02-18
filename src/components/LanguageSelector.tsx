import React, { useState } from 'react';
import { Globe } from 'lucide-react';
import { useLanguage, languageNames } from '../context/LanguageContext';

function LanguageSelector() {
  const { language, setLanguage } = useLanguage();
  const [showDialog, setShowDialog] = useState(false);

  const handleLanguageChange = (newLang: keyof typeof languageNames) => {
    setLanguage(newLang);
    setShowDialog(false);
  };

  return (
    <>
      <button
        onClick={() => setShowDialog(true)}
        className="flex items-center space-x-1 text-white hover:text-green-200"
      >
        <Globe className="h-5 w-5" />
        <span>{languageNames[language]}</span>
      </button>

      {showDialog && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-end justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowDialog(false)}
            ></div>

            {/* Dialog panel */}
            <div className="inline-block transform overflow-hidden rounded-lg bg-white text-left align-bottom shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:align-middle">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-green-100 sm:mx-0 sm:h-10 sm:w-10">
                    <Globe className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">
                      Select Language
                    </h3>
                    <div className="mt-6 grid grid-cols-1 gap-4">
                      {Object.entries(languageNames).map(([code, name]) => (
                        <button
                          key={code}
                          onClick={() => handleLanguageChange(code as keyof typeof languageNames)}
                          className={`flex items-center justify-between rounded-lg px-4 py-3 text-left transition-colors
                            ${language === code 
                              ? 'bg-green-50 text-green-700 ring-2 ring-green-600' 
                              : 'hover:bg-gray-50'
                            }`}
                        >
                          <span className="text-lg">{name}</span>
                          {language === code && (
                            <div className="h-2 w-2 rounded-full bg-green-600"></div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                <button
                  type="button"
                  onClick={() => setShowDialog(false)}
                  className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default LanguageSelector;
