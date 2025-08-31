import { Link } from 'react-router-dom';
import { Camera, ShieldCheck, Users } from 'lucide-react';

const HomePage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Jason Wilkey Photography
          </h1>
          <p className="text-xl text-gray-600">
            Professional sports photography ordering made simple
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-12">
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <Camera className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Quality Photos</h3>
            <p className="text-gray-600">Professional sports photography capturing your athlete's best moments</p>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <Users className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Easy Ordering</h3>
            <p className="text-gray-600">Simple gallery view and package selection for parents</p>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <ShieldCheck className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Secure Process</h3>
            <p className="text-gray-600">Safe and convenient payment through Venmo</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/player/login"
            className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 md:py-4 md:text-lg md:px-10"
          >
            View My Photos
          </Link>
          <Link
            to="/admin/login"
            className="inline-flex items-center justify-center px-8 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 md:py-4 md:text-lg md:px-10"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;