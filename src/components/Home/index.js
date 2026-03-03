import {useState, useEffect, useCallback} from 'react'
import Cookies from 'js-cookie'
import {Link} from 'react-router-dom'
import {FiAlertTriangle} from 'react-icons/fi'
import Sidebar from '../Sidebar'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  loading: 'LOADING',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

const Home = () => {
  const jwtToken = Cookies.get('jwt_token')

  const [featuredList, setFeaturedList] = useState([])
  const [categoryList, setCategoryList] = useState([])
  const [newReleasesList, setNewReleasesList] = useState([])

  const [featuredStatus, setFeaturedStatus] = useState(
    apiStatusConstants.initial,
  )
  const [categoryStatus, setCategoryStatus] = useState(
    apiStatusConstants.initial,
  )
  const [newReleaseStatus, setNewReleaseStatus] = useState(
    apiStatusConstants.initial,
  )

  const fetchFeatured = useCallback(async () => {
    setFeaturedStatus(apiStatusConstants.loading)

    try {
      const response = await fetch(
        'https://apis2.ccbp.in/spotify-clone/featured-playlists',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${jwtToken}`,
          },
        },
      )

      if (response.ok) {
        const data = await response.json()
        setFeaturedList(data.playlists.items)
        setFeaturedStatus(apiStatusConstants.success)
      } else {
        setFeaturedStatus(apiStatusConstants.failure)
      }
    } catch {
      setFeaturedStatus(apiStatusConstants.failure)
    }
  }, [jwtToken])

  const fetchCategories = useCallback(async () => {
    setCategoryStatus(apiStatusConstants.loading)

    try {
      const response = await fetch(
        'https://apis2.ccbp.in/spotify-clone/categories',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${jwtToken}`,
          },
        },
      )

      if (response.ok) {
        const data = await response.json()
        setCategoryList(data.categories.items)
        setCategoryStatus(apiStatusConstants.success)
      } else {
        setCategoryStatus(apiStatusConstants.failure)
      }
    } catch {
      setCategoryStatus(apiStatusConstants.failure)
    }
  }, [jwtToken])

  const fetchNewReleases = useCallback(async () => {
    setNewReleaseStatus(apiStatusConstants.loading)

    try {
      const response = await fetch(
        'https://apis2.ccbp.in/spotify-clone/new-releases',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${jwtToken}`,
          },
        },
      )

      if (response.ok) {
        const data = await response.json()
        setNewReleasesList(data.albums.items)
        setNewReleaseStatus(apiStatusConstants.success)
      } else {
        setNewReleaseStatus(apiStatusConstants.failure)
      }
    } catch {
      setNewReleaseStatus(apiStatusConstants.failure)
    }
  }, [jwtToken])

  useEffect(() => {
    fetchFeatured()
    fetchCategories()
    fetchNewReleases()
  }, [fetchFeatured, fetchCategories, fetchNewReleases])

  const renderLoader = () => (
    <div data-testid="loader" className="loader-container">
      <img
        className="loading-img"
        src="https://res.cloudinary.com/doqujnci2/image/upload/v1770722537/music_ysy7gf.png"
        alt="loading"
      />
      <p className="loading-p">Loading...</p>
    </div>
  )

  const renderSectionFailure = retryFunction => (
    <div className="failure-container">
      <FiAlertTriangle className="warning-icon" />
      <p>Something went wrong</p>
      <button type="button" onClick={retryFunction} className="retry-button">
        Try Again
      </button>
    </div>
  )

  return (
    <div className="home-container">
      <Sidebar />
      <div className="content-container">
        <div className="home-content">
          <h1 className="list-heading">Editor Picks</h1>

          {featuredStatus === apiStatusConstants.loading && renderLoader()}
          {featuredStatus === apiStatusConstants.failure &&
            renderSectionFailure(fetchFeatured)}
          {featuredStatus === apiStatusConstants.success && (
            <ul className="list">
              {featuredList.map(item => (
                <li key={item.id}>
                  <Link to={`/playlist/${item.id}`} className="album-link">
                    <img
                      className="music-images"
                      src={item.images[0]?.url}
                      alt="featured playlist"
                    />
                    <p>{item.name}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <h1 className="list-heading">Genres & Moods</h1>

          {categoryStatus === apiStatusConstants.loading && renderLoader()}
          {categoryStatus === apiStatusConstants.failure &&
            renderSectionFailure(fetchCategories)}
          {categoryStatus === apiStatusConstants.success && (
            <ul className="list">
              {categoryList.map(item => (
                <li key={item.id}>
                  <Link
                    to={`/category/${item.id}/playlists`}
                    className="album-link"
                  >
                    <img
                      className="music-images"
                      src={item.icons[0]?.url}
                      alt="category"
                    />
                    <p>{item.name}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <h1 className="list-heading">New Releases</h1>

          {newReleaseStatus === apiStatusConstants.loading && renderLoader()}
          {newReleaseStatus === apiStatusConstants.failure &&
            renderSectionFailure(fetchNewReleases)}
          {newReleaseStatus === apiStatusConstants.success && (
            <ul className="list">
              {newReleasesList.map(item => (
                <li key={item.id}>
                  <Link to={`/album/${item.id}`} className="album-link">
                    <img
                      className="music-images"
                      src={item.images[0]?.url}
                      alt="new release"
                    />
                    <p>{item.name}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export default Home
