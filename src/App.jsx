import { useEffect, useState } from 'react'
import './App.css'
import Search from './components/Search'
import Spinner from './components/Spinner'
import MovieCard from './components/MovieCard'
import { useDebounce } from 'react-use'
import { getTrendingMovies, updateSearchCount } from '../appwrite'

const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;


const API_OPTION = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`,
  }
}

const App = () => {
  const [seachTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [movieList, setMovieList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [debounceSearchTerm, setDebounceSearchTerm] = useState('');

  useDebounce(()=> setDebounceSearchTerm(seachTerm), 500, [seachTerm]);

  const fetchMovies = async (query = '') => {
    setIsLoading(true);
    try {
      const endpoint = query ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
      : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
      const response = await fetch(endpoint, API_OPTION);
      if (!response.ok) {
        throw new Error('Failed to fetch movies');
      }
      const data = await response.json();
      if (data.Response == 'false') {
        setErrorMessage(data.Error || 'failed to fetch movies');
        setMovieList([]);
        return;
      }
      setMovieList(data.results || []);
      if (query && data.results.length > 0) {
        try {
          await updateSearchCount(query, data.results[0]);
          console.log("Search count updated successfully");
        } catch (error) {
          console.error("Failed to update search count:", error);
          // Optionally show a user-friendly message
          setErrorMessage("Couldn't save search data. Please try again.");
        }
      }
      
    } catch (error) {
      console.error(`Error fetching movies: ${error}`);
      setErrorMessage('Error fetching movies. Please try again later.');
    }
    finally{
      setIsLoading(false);
    }
  }
   const fetchTrendingMovies = async () => {
    try {
      const response = await getTrendingMovies();
      setTrendingMovies(response);
      if (!response.ok) {
        throw new Error('Failed to fetch trending movies');
      }
      const data = await response.json();
      setTrendingMovies(data.results || []);
    } catch (error) {
      console.error(`Error fetching trending movies: ${error}`);
    }
  }
  useEffect(() => {
    fetchMovies(debounceSearchTerm);
  }, [debounceSearchTerm]);

  useEffect(() => {
    fetchTrendingMovies();
  },[]);
  return (
    <>
      <div className="pattern" />
      <div className="wrapper">
        <header>
          <img src="./hero.png" alt="" />
          <h1>Find <span className='text-gradient'>movies</span> you'll enjoy without hassles</h1>
          <Search seachTerm={seachTerm} setSearchTerm={setSearchTerm} />
        </header>
        {trendingMovies.length > 0 && (
          <section className='trending'>
          <h2>Trending Movies</h2>
          <ul>
            {trendingMovies.map((movies,index)=> (
              <li key={movies.$id}>
              <p>{index+1}</p>
              <img src={movies.poster_url} alt="" />
            </li>
            ))}
            
          </ul>
        </section>
        ) }
        
        <section className='all-movies'>
          <h2 className=''>All movies</h2>
          {isLoading ? (<Spinner/>)
          :errorMessage ? (<p className='text-red-500'>{errorMessage}</p>):
          (
            <ul>
              {movieList.map((movie)=>(
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </ul>
          )}
         
        </section>
      </div>

    </>

  );
}

export default App
