import React from 'react';
import useParallax from '../../hooks/useParallax';
import { Link } from "react-router-dom";
import CurrentPrice from "../CurrentPrice/CurrentPrice";
import PriceChart from "../PriceChart/PriceChart";

const StockCard = (props) => {
  const { socket, stock, showFavorite = false, isFavorited = false, onToggleFavorite } = props;
  const { ref: parallaxRef, onMouseMove, onMouseLeave } = useParallax({ strength: 6, depth: 12 });

  return (
    <div
      key={stock._id}
  className="group w-full h-full mx-auto overflow-hidden bg-white rounded-xl shadow-lg dark:bg-gray-900 mt-4 flex flex-col hover-card hover-epic hover-tilt animate-scale-in border border-transparent transform transition-all ease-out duration-300 cursor-pointer will-change-transform hover:scale-110 hover:-translate-y-3 hover:shadow-2xl hover:z-10 hover:border-primary hover:ring-4 hover:ring-primary/60 hover:ring-offset-2 hover:ring-offset-white dark:hover:ring-offset-gray-900 hover:bg-gray-50"
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      ref={parallaxRef}
    >
      {showFavorite && (
        <div className="flex items-center justify-end px-3 pt-3">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleFavorite && onToggleFavorite(); }}
            title={isFavorited ? 'Unfavorite' : 'Add to favorites'}
            className={`btn-transition inline-flex items-center justify-center w-10 h-10 rounded-full border shadow-md ${
              isFavorited
                ? 'bg-yellow-500 text-white border-yellow-600 ring-2 ring-yellow-200/60'
                : 'bg-gray-100 dark:bg-gray-800 text-yellow-600 border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.802 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.802-2.034a1 1 0 00-1.175 0l-2.802 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81H7.03a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </button>
        </div>
      )}
      <div className="relative">
        <Link to={`/stock/${stock._id}`}>
          <img className="object-contain w-full h-64 p-8 bg-gray-100 dark:bg-gray-700 transform transition-all ease-out duration-300 group-hover:scale-110 group-hover:brightness-110 group-hover:contrast-110 hover-shine" src={stock.icon} alt={stock.name} />
        </Link>
      </div>
      <Link to={`/stock/${stock._id}`} className="flex-1 flex flex-col">
        <div className="px-4 pt-5 pb-1 text-center animate-fade-in">
          <h1 className="block text-2xl font-bold text-gray-800 dark:text-white break-words whitespace-normal transition-colors duration-200 group-hover:text-primary">
            {stock.name}
          </h1>
          <span className="text-sm text-gray-600 dark:text-gray-300">{stock.exchange}:{stock.ticker}</span>
        </div>
        <div className="py-5 text-center flex flex-col items-center justify-center mt-auto animate-fade-in">
          <CurrentPrice currentPrice={stock.currentPrice} ticker={stock.ticker} socket={socket} showChange={false} />
          <div className="my-2"></div>
          <PriceChart id={stock.ticker} legendDisplay={false} xDisplay={false} yDisplay={false} socket={socket} ticker={stock.ticker} currPrice={stock.currentPrice} styleSet={"h-20 w-40"} />
        </div>
      </Link>
        <div className="py-5 text-center flex items-center justify-center mt-auto">
        <Link to={`/transaction/${stock._id}`} className="btn-transition btn-epic w-1/3 px-4 py-2 font-medium tracking-wide text-white capitalize bg-primary rounded-md dark:bg-blue-600 hover:bg-primary-dark dark:hover:bg-blue-700 focus:outline-none focus:bg-primary-dark dark:focus:bg-blue-700">
          Buy
        </Link>
        <Link to={`/stock/${stock._id}`} className="btn-transition btn-epic ml-4 w-1/3 ml-2 px-4 py-2 font-medium tracking-wide text-white capitalize bg-muted rounded-md dark:bg-gray-800 hover:bg-muted-dark dark:hover:bg-gray-700 focus:outline-none focus:bg-muted-dark dark:focus:bg-gray-700">
          Details
        </Link>
      </div>
    </div>
  );
}

export default StockCard;
