import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gray-200 dark:bg-gray-900 py-12">
      <div className="container px-8 sm:px-16 py-4 mx-auto">
        <div className="lg:flex">
          <div className="w-full -mx-6 lg:w-2/5">
            <div className="px-6">
              <div>
                <Link to="/" className="text-xl font-bold text-gray-800 dark:text-white hover:text-gray-700 dark:hover:text-gray-300">STONKS</Link>
              </div>

              <p className="max-w-md mt-2 text-gray-500 dark:text-gray-400">Simulated Trading and Optimized Network for Knowledge & Strategy</p>

              <div className="flex mt-4 -mx-2"></div>
            </div>
          </div>

          <div className="mt-6 lg:mt-0 lg:flex-1">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              { /* Info section removed from homepage footer */ }

              { /* Removed external personal links */ }
            </div>
          </div>
        </div>

        <hr className="h-px my-6 bg-gray-300 border-none dark:bg-gray-700" />

        <div>
          <p className="text-center text-gray-800 dark:text-white">© STONKS {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
