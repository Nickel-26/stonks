import React, { useState, useEffect, useRef } from "react";

const CurrentPrice = (props) => {
  const { currentPrice, ticker, socket, showChange = true } = props;
  const [price, setPrice] = useState(parseFloat(currentPrice).toFixed(2));
  const [change, setChange] = useState(0.00);
  const [gain, setGain] = useState(true);
  const prevPriceRef = useRef(parseFloat(currentPrice));

  useEffect(() => {
    let mounted = true;
    
    const handlePriceUpdate = (data) => {
      if (mounted) {
        let newPrice = parseFloat(data);
        setPrice(newPrice.toFixed(2));
        
        // Calculate percentage change only if we have a valid previous price
        if (prevPriceRef.current > 0 && !isNaN(prevPriceRef.current)) {
          let percentChange = Math.abs(((newPrice - prevPriceRef.current) / prevPriceRef.current) * 100).toFixed(2);
          setChange(percentChange);
          if (newPrice > prevPriceRef.current) {
            setGain(false); // Price went up, it's a gain
          } else {
            setGain(true); // Price went down, it's a loss
          }
        }
        
        // Update previous price for next comparison
        prevPriceRef.current = newPrice;
      }
    };
    
    socket.on(ticker, handlePriceUpdate);
    
    return () => {
      mounted = false;
      socket.off(ticker, handlePriceUpdate); // Clean up the specific listener
    }
  }, [socket, ticker]);


  return (
    <>
      {gain ?
        <span className="relative inline-block px-3 py-1 font-semibold text-red-900 leading-tight">
          <span aria-hidden="true" className="absolute inset-0 bg-red-200 dark:bg-red-700 opacity-50 rounded-full">
          </span>
          <span className="relative text-red-500 dark:text-red-400">
            ${price} {showChange && (<span className="ml-2 text-xs hidden xl:inline">-{change}% down</span>)}
          </span>
        </span>
        :
        <span className="relative inline-block px-3 py-1 font-semibold text-green-900 leading-tight">
          <span aria-hidden="true" className="absolute inset-0 bg-green-200 dark:bg-green-700 opacity-50 rounded-full">
          </span>
          <span className="relative text-green-500 dark:text-green-40">
            ${price} {showChange && (<span className="ml-2 text-xs hidden xl:inline">+{change}% up</span>)}
          </span>
        </span>
      }
    </>
  );
}

export default CurrentPrice;