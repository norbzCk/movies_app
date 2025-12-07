import React from 'react'

const Search =({seachTerm,setSearchTerm})=>{
    return (
        <div className="search">
            <div className="">
                <img src="./search.svg" alt="" />
                <input type="text" placeholder="Search throgh thousand of movies" value={seachTerm}
                onChange={(e)=> setSearchTerm(e.target.value)} />
            </div>
        </div>
    )
}

export default Search