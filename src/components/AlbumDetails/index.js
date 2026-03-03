import {useEffect, useState, useRef} from 'react'
import Cookies from 'js-cookie'
import {IoMdArrowBack} from 'react-icons/io'
import {useParams, useHistory} from 'react-router-dom'
import {FaPause, FaPlay} from 'react-icons/fa'
import {FiAlertTriangle} from 'react-icons/fi'
import Sidebar from '../Sidebar'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  loading: 'LOADING',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

const AlbumDetails = () => {
  const {id} = useParams()
  const history = useHistory()

  const jwtToken = Cookies.get('jwt_token')

  const [albumData, setAlbumData] = useState(null)
  const [tracksList, setTracksList] = useState([])
  const [apiStatus, setApiStatus] = useState(apiStatusConstants.initial)

  const [selectedTrack, setSelectedTrack] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const audioRef = useRef(null)

  const handleBack = () => {
    history.goBack()
  }

  const handlePlayPause = () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }

    setIsPlaying(!isPlaying)
  }

  useEffect(() => {
    const fetchAlbumDetails = async () => {
      setApiStatus(apiStatusConstants.loading)

      const url = `https://apis2.ccbp.in/spotify-clone/album-details/${id}`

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
          setAlbumData(data)
          setTracksList(data.tracks.items)
          setApiStatus(apiStatusConstants.success)
        } else {
          setApiStatus(apiStatusConstants.failure)
        }
      } catch (error) {
        setApiStatus(apiStatusConstants.failure)
      }
    }

    fetchAlbumDetails()
  }, [id, jwtToken])

  const getFormattedDuration = ms => {
    const minutes = Math.floor(ms / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    return `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`
  }

  const handleTrackSelect = track => {
    if (!track.preview_url) return

    setSelectedTrack(track)
    setIsPlaying(true)

    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play()
      }
    }, 0)
  }

  const renderLoader = () => (
    <div data-testid="loader" className="loader-container">
      <p>Loading...</p>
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
    <div className="album-content">
      <div className="album-header">
        <img
          src={albumData.images[0].url}
          alt="album"
          className="album-image"
        />
        <div className="albums-header-content">
          <p className="new-releases-heading">New Releases</p>
          <h1 className="album-title">{albumData.name}</h1>
          <p className="album-artist">{albumData.artist}</p>
        </div>
      </div>

      <table className="tracks-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Track</th>
            <th>Time</th>
            <th>Popularity</th>
          </tr>
        </thead>

        <tbody>
          {tracksList.map((track, index) => (
            <tr
              key={track.id}
              onClick={() => handleTrackSelect(track)}
              className="track-row"
            >
              <td>{index + 1}</td>

              <td>
                <div className="track-name-artist">
                  <p className="table-content">{track.name}</p>
                  <p className="track-artist">
                    {track.artists.map(a => a.name).join(', ')}
                  </p>
                </div>
              </td>

              <td>
                {Math.floor(track.duration_ms / 60000)}:
                {((track.duration_ms % 60000) / 1000)
                  .toFixed(0)
                  .padStart(2, '0')}
              </td>

              <td>{track.popularity}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="album-track-list">
        {tracksList.map((track, index) => (
          <li
            key={track.id}
            className="track-item"
            onClick={() => handleTrackSelect(track)}
          >
            <div className="mobile-track-left">
              <p className="track-index">{index + 1}</p>

              <div className="track-name-artist">
                <p className="track-name">{track.name}</p>
                <p className="track-artist">
                  {track.artists.map(a => a.name).join(', ')}
                </p>
              </div>
            </div>

            <p className="duration">
              {getFormattedDuration(track.duration_ms)}
            </p>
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
    <div className="album-container">
      <div className="sidebar-responsive">
        <Sidebar />
      </div>
      <div className="main-container">
        <button type="button" className="back-btn" onClick={handleBack}>
          <IoMdArrowBack className="back-icon" />
          Back
        </button>
        {renderContent()}
        {selectedTrack && (
          <div className="bottom-player">
            <div className="player-info">
              <img
                src={albumData.images[0].url}
                alt="playlist"
                className="player-img"
              />
              <div className="player-title-artist">
                <p className="player-title">{selectedTrack.name}</p>
                <p className="player-artist">{selectedTrack.artists[0].name}</p>
              </div>
            </div>

            <audio
              ref={audioRef}
              className="desktop-audio"
              controls
              src={selectedTrack.preview_url}
            >
              <track kind="captions" />
            </audio>

            <button
              className="mobile-play-btn"
              type="button"
              onClick={handlePlayPause}
            >
              {isPlaying ? (
                <FaPause className="play-icon" />
              ) : (
                <FaPlay className="play-icon" />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default AlbumDetails
