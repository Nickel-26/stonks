import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getHistory } from '../../actions/history';

const History = () => {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.historyReducer);
  const error = useSelector((state) => state.historyErrorsReducer);

  useEffect(() => {
    dispatch(getHistory());
  }, [dispatch]);

  return (
    <div className="bg-white dark:bg-gray-800 pt-24 lg:pt-16 md:pt-32 sm:pt-32 min-h-screen">
      <div className="container mx-auto px-6 py-4">
        <h1 className="text-3xl font-semibold text-gray-800 dark:text-white mb-4">Balance History</h1>
        {error && (
          <div className="mb-4 flex w-full max-w-sm overflow-hidden bg-white rounded-lg shadow-md dark:bg-gray-800">
            <div className="flex items-center justify-center w-12 bg-red-500">
              <svg className="w-6 h-6 text-white fill-current" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 3.36667C10.8167 3.36667 3.3667 10.8167 3.3667 20C3.3667 29.1833 10.8167 36.6333 20 36.6333C29.1834 36.6333 36.6334 29.1833 36.6334 20C36.6334 10.8167 29.1834 3.36667 20 3.36667ZM19.1334 33.3333V22.9H13.3334L21.6667 6.66667V17.1H27.25L19.1334 33.3333Z" />
              </svg>
            </div>
            <div className="px-4 py-2 -mx-3">
              <div className="mx-3">
                <span className="font-semibold text-red-500 dark:text-red-400">Error</span>
                <p className="text-sm text-gray-600 dark:text-gray-200">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full leading-normal">
            <thead>
              <tr>
                <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">When</th>
                <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">Action</th>
                <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">Ticker</th>
                <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">Shares</th>
                <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">Change</th>
                <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">Balance</th>
                <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">Note</th>
              </tr>
            </thead>
            <tbody>
              {items?.length ? items.map(i => (
                <tr key={i._id} className="bg-white dark:bg-gray-700">
                  <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">{new Date(i.loggedAt).toLocaleString()}</td>
                  <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">{i.action}</td>
                  <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">{i.ticker || '-'}</td>
                  <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">{i.shares ?? '-'}</td>
                  <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm">
                    {i.change >= 0 ? (
                      <span className="relative inline-block px-3 py-1 font-semibold text-green-900 leading-tight">
                        <span aria-hidden="true" className="absolute inset-0 bg-green-200 dark:bg-green-700 opacity-50 rounded-full" />
                        <span className="relative text-green-600 dark:text-green-300">+${Number(i.change).toFixed(2)}</span>
                      </span>
                    ) : (
                      <span className="relative inline-block px-3 py-1 font-semibold text-red-900 leading-tight">
                        <span aria-hidden="true" className="absolute inset-0 bg-red-200 dark:bg-red-700 opacity-50 rounded-full" />
                        <span className="relative text-red-600 dark:text-red-300">-${Math.abs(Number(i.change)).toFixed(2)}</span>
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">${Number(i.balanceAfter).toFixed(2)}</td>
                  <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">
                    {i.note || (i.action.startsWith('RULE_') ? 'Rule triggered' : '-')}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="7" className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">No history yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default History;
