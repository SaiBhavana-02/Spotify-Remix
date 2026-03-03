import {useEffect, useState} from 'react'
import Cookies from 'js-cookie'
import {IoMdArrowBack} from 'react-icons/io'
import {useParams, Link, useHistory} from 'react-router-dom'
import {FiAlertTriangle} from 'react-icons/fi'
import Sidebar from '../Sidebar'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  loading: 'LOADING',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

const CategoryPlaylists = () => {
  const {id} = useParams()
  const history = useHistory()

  const jwtToken = Cookies.get('jwt_token')

  const [playlists, setPlaylists] = useState([])
  const [apiStatus, setApiStatus] = useState(apiStatusConstants.initial)

  const handleBack = () => {
    history.goBack()
  }

  useEffect(() => {
    const fetchCategoryPlaylists = async () => {
      setApiStatus(apiStatusConstants.loading)

      const url = `https://apis2.ccbp.in/spotify-clone/category-playlists/${id}`
      const options = {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${jwtToken}`,
        },
      }

      try {
        const response = await fetch(url, options)
        const data = await response.json()

        if (response.ok) {
          const updatedPlaylists = data.playlists.items.map(item => ({
            id: item.id,
            name: item.name,
            imageUrl: item.images[0].url,
          }))
          setPlaylists(updatedPlaylists)
          setApiStatus(apiStatusConstants.success)
        } else {
          setApiStatus(apiStatusConstants.failure)
        }
      } catch (error) {
        setApiStatus(apiStatusConstants.failure)
      }
    }

    fetchCategoryPlaylists()
  }, [id, jwtToken])

  const renderLoader = () => (
    <div data-testid="loader" className="loader-container">
      <img
        className="loading-img"
        src="https://res.cloudinary.com/doqujnci2/image/upload/v1770722537/music_ysy7gf.png"
        alt=""
      />
      <p className="loading-p">Loading...</p>
    </div>
  )

  const renderFailure = retryFunction => (
    <div className="failure-container">
      <FiAlertTriangle className="warning-icon" />
      <p>Something went wrong</p>
      <button type="button" onClick={retryFunction} className="retry-button">
        Try Again
      </button>
    </div>
  )

  const renderSuccess = () => (
    <div className="category-content">
      <h1 className="category-title">Podcast</h1>

      <ul className="playlists-list">
        {playlists.map(item => (
          <li key={item.id} className="playlist-item">
            <Link to={`/playlist/${item.id}`} className="playlist-link">
              <img
                src={item.imageUrl}
                alt="featured playlist"
                className="playlist-image"
              />
              <p className="playlist-name">{item.name}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )

  const renderContent = () => {
    switch (apiStatus) {
      case apiStatusConstants.loading:
        return renderLoader()
      case apiStatusConstants.success:
        return renderSuccess()
      case apiStatusConstants.failure:
        return renderFailure()
      default:
        return null
    }
  }

  return (
    <div className="category-container">
      <div className="sidebar-responsive">
        <Sidebar />
      </div>
      <div className="main-container">
        <button type="button" className="back-btn" onClick={handleBack}>
          <IoMdArrowBack className="back-icon" />
          Back
        </button>
        {renderContent()}
      </div>
    </div>
  )
}

export default CategoryPlaylists
