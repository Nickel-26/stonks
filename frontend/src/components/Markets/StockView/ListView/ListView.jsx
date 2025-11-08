import React from 'react';
import { Link, useHistory } from "react-router-dom";
import ListViewSkeleton from './ListViewSkeleton';
import CurrentPrice from "../../../CurrentPrice/CurrentPrice";
import PriceChart from "../../../PriceChart/PriceChart";

const ListView = (props) => {
  const { 
    socket, 
    filteredStocks,
    sortByField,
    sortByName,
    sortByTicker,
    sortByPrice,
    setSortByName,
    setSortByTicker,
    setSortByPrice,
    favorites = [],
    onToggleFavorite,
  } = props;
  const history = useHistory();

  const detailPage = (id) => {
    history.push(`/stock/${id}`);
  }

  return (
    <div className="-mx-4 sm:-mx-8 px-4 sm:px-8 py-4 overflow-x-auto">
      <div className="inline-block min-w-full shadow rounded-lg overflow-hidden">
        <table className="table-fixed min-w-xl sm:min-w-full leading-normal">
          <thead>
            <tr>
              <th onClick={() => { sortByField("name", sortByName); setSortByName((prevSortByName) => !prevSortByName); }} scope="col" className="cursor-pointer hidden md:table-cell w-1/5 px-5 py-3 bg-gray-50 dark:bg-gray-900  border-b border-gray-200 dark:border-gray-800 text-gray-800  dark:text-white text-left text-sm uppercase font-normal">
                Name
              </th>
              <th onClick={() => { sortByField("ticker", sortByTicker); setSortByTicker((prevSortByTicker) => !prevSortByTicker); }} scope="col" className="cursor-pointer w-1/5 px-5 py-3 bg-gray-50 dark:bg-gray-900  border-b border-gray-200 dark:border-gray-800 text-gray-800  text-left dark:text-white text-sm uppercase font-normal">
                Ticker
              </th>
              <th onClick={() => { sortByField("currentPrice", sortByPrice); setSortByPrice((prevSortByPrice) => !prevSortByPrice); }} scope="col" className="cursor-pointer w-1/5 px-5 py-3 bg-gray-50 dark:bg-gray-900  border-b border-gray-200 dark:border-gray-800 text-gray-800  text-left dark:text-white text-sm uppercase font-normal">
                Current Price
              </th>
              <th scope="col" className="hidden md:table-cell w-1/6 px-5 py-3 bg-gray-50 dark:bg-gray-900  border-b border-gray-200 dark:border-gray-800 text-gray-800  text-left dark:text-white text-sm uppercase font-normal">
                Chart
              </th>
              <th scope="col" className="w-1/6 px-5 py-3 bg-gray-50 dark:bg-gray-900  border-b border-gray-200 dark:border-gray-800 text-gray-800  text-left dark:text-white text-sm uppercase font-normal">

              </th>
            </tr>
          </thead>
          <tbody>
            {!filteredStocks?.length ?
              <ListViewSkeleton />
              :
              <>
                {filteredStocks.map((stock) => (
                  <tr key={stock._id} className="bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-150">
                    <td onClick={() => detailPage(stock._id)} className="hidden md:table-cell px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm cursor-pointer">
                      <div className="flex items-center">
                        <p className="text-gray-900 dark:text-white whitespace-no-wrap">
                          {stock.name}
                        </p>
                      </div>
                    </td>
                    <td onClick={() => detailPage(stock._id)} className="px-5 py-5 border-b border-gray-200 dark:border-gray-800   text-sm cursor-pointer">
                      <p className="text-gray-900 dark:text-white whitespace-no-wrap">
                        {stock.ticker}
                      </p>
                    </td>
                    <td onClick={() => detailPage(stock._id)} className="px-5 py-5 border-b border-gray-200 dark:border-gray-800   text-sm cursor-pointer">
                      <CurrentPrice currentPrice={stock.currentPrice} ticker={stock.ticker} socket={socket} showChange={false} />
                    </td>
                    <td onClick={() => detailPage(stock._id)} className="hidden md:table-cell px-5 py-5 border-b border-gray-200 dark:border-gray-800   text-sm cursor-pointer">
                      <PriceChart id={stock.ticker} legendDisplay={false} xDisplay={false} yDisplay={false} socket={socket} ticker={stock.ticker} currPrice={stock.currentPrice} styleSet={"h-16 w-32"} />
                    </td>
                    <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800   text-sm flex items-center">
                      <Link to={`/transaction/${stock._id}`} className="btn-transition px-4 py-2 font-medium tracking-wide text-white capitalize bg-primary rounded-md dark:bg-blue-600 hover:bg-primary-dark dark:hover:bg-blue-700 focus:outline-none focus:bg-primary-dark dark:focus:bg-blue-700">
                        Buy
                      </Link>
                      <Link to={`/stock/${stock._id}`} className="btn-transition ml-2 px-4 py-2 font-medium tracking-wide text-white capitalize bg-muted rounded-md dark:bg-gray-800 hover:bg-muted-dark dark:hover:bg-gray-700 focus:outline-none focus:bg-muted-dark dark:focus:bg-gray-700">
                        Details
                      </Link>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onToggleFavorite && onToggleFavorite(stock.ticker); }}
                        title={favorites.includes(stock.ticker) ? 'Unfavorite' : 'Add to favorites'}
                        className={`btn-transition ml-auto inline-flex items-center justify-center w-10 h-10 rounded-full border shadow-md ${
                          favorites.includes(stock.ticker)
                            ? 'bg-yellow-500 text-white border-yellow-600 ring-2 ring-yellow-200/60'
                            : 'bg-gray-100 dark:bg-gray-700 text-yellow-600 border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.802 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.802-2.034a1 1 0 00-1.175 0l-2.802 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81H7.03a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </>
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ListView;