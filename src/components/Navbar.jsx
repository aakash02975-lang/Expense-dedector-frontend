import React from "react";
import Button from "./Button";

const Navbar = () => {
  return (
    <div className="navbar bg-base-100  px-6">
      
      <div className="flex-1">
        <a className="text-xl font-bold">Expense Dedector</a>
      </div>

      <div className="flex gap-10">
        <Button text="Log in"  className=""/>
        <Button text="Start Now" />
      </div>

    </div>
  );
};

export default Navbar;