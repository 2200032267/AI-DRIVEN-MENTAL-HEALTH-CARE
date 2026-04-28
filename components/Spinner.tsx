import React from 'react';

const sizeMap = {
  '6': 'h-6 w-6',
  '8': 'h-8 w-8',
};

type SpinnerSize = keyof typeof sizeMap;

const Spinner = ({ size = '8' }: { size?: SpinnerSize }) => {
  return (
    <div
      className={`animate-spin rounded-full border-t-2 border-r-2 border-sky-500 border-solid ${sizeMap[size]}`}
    ></div>
  );
};

export default Spinner;