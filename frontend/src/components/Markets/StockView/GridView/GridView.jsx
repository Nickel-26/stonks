import React from 'react';
import GridViewSkeleton from './GridViewSkeleton';
import StockCard from '../../../StockCard/StockCard';

const GridView = (props) => {
  const { socket, filteredStocks, favorites = [], onToggleFavorite, showFavorite = true } = props;

  return (
    <div className="-mx-4 sm:-mx-8 px-4 sm:px-8 py-4 overflow-x-auto">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 items-stretch">
        {!filteredStocks?.length ?
          <GridViewSkeleton />
          :
          <>
            {filteredStocks.map((stock) => (
              <StockCard
                key={stock._id}
                stock={stock}
                socket={socket}
                showFavorite={showFavorite}
                isFavorited={favorites.includes(stock.ticker)}
                onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(stock.ticker) : undefined}
              />
            ))}
          </>
        }
      </div>
    </div>
  );
}

export default GridView;