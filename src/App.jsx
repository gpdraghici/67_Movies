import { useEffect, useState } from "react"
import { useDebounce } from "react-use";
import Search from "./components/Search"
import Loader from "./components/Loader"
import Card from "./components/Card"

const API_BASE_URL = 'https://api.themoviedb.org/3/';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`
  }
}

export const App = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [movieList, setMovieList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  
  useDebounce(()=>setDebouncedSearch(searchTerm), 500, [searchTerm])

  const fetchMovies = async(query= '') => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const endpoint = query 
      ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
      : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
      const response = await fetch(endpoint, API_OPTIONS);

      if(!response.ok){
        throw new Error('Failed to fetch movies');
      }

      const data = await response.json();

      setMovieList(data.results || []);


    } catch(error){
      console.error(`Error fetching movies: ${error}`);
      setErrorMessage('API Failed to Fetch Movies :(');
    } finally{
      setIsLoading(false);
    }
  }

  useEffect(()=>{
    fetchMovies(debouncedSearch);
  }, [debouncedSearch]);

  return (
    <main>
      <div className='wrapper'>
        <header>
          <h1> <span className='text-gradient'>67</span> Movies</h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}></Search>
        </header>
        <section className="all-movies">
          <h2 className="mt-5">Movies</h2>
          {isLoading ? (
            <Loader/>
          ) : errorMessage ? (
            <p className = "text-red-500"> {errorMessage}</p>
          ): (
            <ul>
              {movieList.map((movie)=>(
                <Card key={movie.id} movie={movie}></Card>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}

export default App