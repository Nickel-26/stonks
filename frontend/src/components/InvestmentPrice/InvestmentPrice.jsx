import React, { useState, useEffect } from "react";

const InvestmentPrice = (props) => {
  const { socket, shares, ticker, initialInvestment, mode = 'both' } = props;
  const [price, setPrice] = useState(initialInvestment);

  useEffect(() => {
    const handler = (data) => setPrice(data);
    socket.on(ticker, handler);
    return () => {
      // Clean up listener for this ticker channel
      if (socket && typeof socket.off === 'function') {
        socket.off(ticker, handler);
      }
    }
  }, [socket, ticker]);

  // Calculate current value and absolute gain/loss in dollars
  const currentValueNum = (Number(price) * Number(shares));
  const initialInvestmentNum = Number(initialInvestment);
  const diffNum = currentValueNum - initialInvestmentNum;
  const gain = diffNum > 0;
  const value = currentValueNum.toFixed(2);
  const diffAbs = Math.abs(diffNum).toFixed(2);

  const Pill = ({ children, positive }) => (
    <span className={`relative inline-block px-3 py-1 font-semibold leading-tight ${positive ? 'text-green-900' : 'text-red-900'}`}>
      <span aria-hidden="true" className={`absolute inset-0 opacity-50 rounded-full ${positive ? 'bg-green-200 dark:bg-green-700' : 'bg-red-200 dark:bg-red-700'}`}></span>
      <span className={`relative ${positive ? 'text-green-500 dark:text-green-40' : 'text-red-500 dark:text-red-400'}`}>
        {children}
      </span>
    </span>
  );

  if (mode === 'value') {
    return (
      <Pill positive={gain}>
        ${value}
      </Pill>
    );
  }

  if (mode === 'diff') {
    const signed = `${gain ? '+' : '-'}$${diffAbs}`;
    return (
      <Pill positive={gain}>
        {signed}
      </Pill>
    );
  }

  // mode === 'both'
  return (
    <Pill positive={gain}>
      ${value} <span className="ml-2 text-xs hidden xl:inline">{gain ? `+$${diffAbs} up` : `$${diffAbs} down`}</span>
    </Pill>
  );
}

export default InvestmentPrice;