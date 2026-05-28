import React from "react";

const Button = ({ text }) => {
  return (
    <button className="relative px-6 py-3 shadow-sm font-medium text-black bg-white rounded-sm uppercase text-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl active:translate-y-0 active:shadow-md overflow-hidden group">
      
      {text}

      <span className="absolute inset-0 bg-white rounded-full transition-all duration-500 scale-100 group-hover:scale-150 opacity-0 group-hover:opacity-20"></span>
    
    </button>
  );
};

export default Button;