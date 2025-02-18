import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserType } from '../../types/auth';
import { useLanguage } from '../../context/LanguageContext';

function SignupForm() {
  const { signup } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  
  const [userType, setUserType] = useState<UserType>('BUYER_SELLER');
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }

    if (userType === 'BUYER_SELLER') {
      if (!/^\d{10}$/.test(identifier)) {
        setError('Please enter a valid 10-digit mobile number');
        return false;
      }
    } else {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
        setError('Please enter a valid email address');
        return false;
      }
      if (!department || !employeeId) {
        setError('Department and Employee ID are required');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const signupData = userType === 'BUYER_SELLER'
        ? {
            name,
            mobileNumber: identifier,
            password,
            userType: 'BUYER_SELLER' as const
          }
        : {
            name,
            email: identifier,
            password,
            department,
            employeeId,
            userType: 'GOVERNMENT' as const
          };

      const result = await signup(signupData);
      
      if (result.success) {
        navigate('/');
      } else {
        setError(result.error || 'Signup failed');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-6 sm:px-8 lg:px-12">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-lg shadow-md">
        <div>
          <h2 className="text-center text-3xl font-bold text-gray-900 capitalize">
            {t('signupTitle')}
          </h2>
        </div>
        
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 capitalize">
                {t('userType')}
              </label>
              <select
                value={userType}
                onChange={(e) => setUserType(e.target.value as UserType)}
                className="mt-1 block w-full py-2.5 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-700 capitalize"
              >
                <option value="BUYER_SELLER" className="capitalize">{t('buyerSeller')}</option>
                <option value="GOVERNMENT" className="capitalize">{t('government')}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 capitalize">
                {t('name')}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full py-2.5 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-700"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 capitalize">
                {userType === 'BUYER_SELLER' ? t('mobileNumber') : t('email')}
              </label>
              <input
                type={userType === 'BUYER_SELLER' ? 'tel' : 'email'}
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={userType === 'BUYER_SELLER' ? '1234567890' : 'email@gov.in'}
                className="mt-1 block w-full py-2.5 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-700"
              />
            </div>

            {userType === 'GOVERNMENT' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 capitalize">
                    {t('department')}
                  </label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="mt-1 block w-full py-2.5 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 capitalize">
                    {t('employeeId')}
                  </label>
                  <input
                    type="text"
                    required
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    className="mt-1 block w-full py-2.5 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-700"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 capitalize">
                {t('password')}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full py-2.5 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-700"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 capitalize">
                {t('confirmPassword')}
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 block w-full py-2.5 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-700"
              />
            </div>
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center font-medium p-2 bg-red-50 rounded-md">
              {error}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-colors duration-200"
            >
              {loading ? t('signingUp') : t('signup')}
            </button>
          </div>

          <div className="text-sm text-center">
            <span className="text-gray-600">{t('haveAccount')}</span>{' '}
            <Link to="/login" className="font-medium text-green-600 hover:text-green-500">
              {t('login')}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SignupForm;
