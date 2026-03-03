import {useEffect, useState, useRef} from 'react'
import Cookies from 'js-cookie'
import {useParams, useHistory} from 'react-router-dom'
import {FaPause, FaPlay} from 'react-icons/fa'
import {IoMdArrowBack} from 'react-icons/io'
import {FiAlertTriangle} from 'react-icons/fi'
import Sidebar from '../Sidebar'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  loading: 'LOADING',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

function getTimeAgo(dateString) {
  const releaseDate = new Date(dateString)
  const now = new Date()

  const diffInSeconds = Math.floor((now - releaseDate) / 1000)

  const minutes = Math.floor(diffInSeconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  const rtf = new Intl.RelativeTimeFormat('en', {numeric: 'auto'})

  if (years > 0) return rtf.format(-years, 'year')
  if (months > 0) return rtf.format(-months, 'month')
  if (days > 0) return rtf.format(-days, 'day')
  if (hours > 0) return rtf.format(-hours, 'hour')
  if (minutes > 0) return rtf.format(-minutes, 'minute')

  return 'Just now'
}

const PlaylistDetails = () => {
  const {id} = useParams()
  const history = useHistory()

  const jwtToken = Cookies.get('jwt_token')

  const [playlistData, setPlaylistData] = useState(null)
  const [tracks, setTracks] = useState([])
  const [apiStatus, setApiStatus] = useState(apiStatusConstants.initial)

  const [selectedTrack, setSelectedTrack] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const audioRef = useRef(null)

  const handleBack = () => {
    history.goBack()
  }

  useEffect(() => {
    const fetchPlaylistDetails = async () => {
      setApiStatus(apiStatusConstants.loading)

      const url = `https://apis2.ccbp.in/spotify-clone/playlists-details/${id}`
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
          setPlaylistData(data)
          setTracks(data.tracks.items)
          setApiStatus(apiStatusConstants.success)
        } else {
          setApiStatus(apiStatusConstants.failure)
        }
      } catch (error) {
        setApiStatus(apiStatusConstants.failure)
      }
    }

    fetchPlaylistDetails()
  }, [id, jwtToken])

  const handlePlayPause = () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }

    setIsPlaying(!isPlaying)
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
    <div className="playlist-content">
      <div className="playlist-header">
        <img
          src={playlistData.images[0].url}
          alt="playlist"
          className="playlist-img"
        />
        <div className="playlist-header-content">
          <p className="playlist-category">Editors picks</p>
          <h1 className="playlist-heading">{playlistData.name}</h1>
          <p className="playlist-description">{playlistData.description}</p>
        </div>
      </div>

      <table className="tracks-table">
        <thead className="table-row">
          <tr>
            <th>#</th>
            <th>Track</th>
            <th>Album</th>
            <th>Time</th>
            <th>Artist</th>
            <th>Added</th>
          </tr>
        </thead>

        <tbody>
          {tracks.map((item, index) => {
            if (!item.track) return null
            const {track} = item

            return (
              <tr
                key={track.id}
                onClick={() => handleTrackSelect(track)}
                className="track-row"
              >
                <td className="table-lg">{index + 1}</td>
                <td>
                  <div className="track-name-artist">
                    <p className="table-content">{track.name}</p>
                    <p className="track-artist">{track.artists[0].name}</p>
                  </div>
                </td>
                <td className="table-lg">{track.album.name}</td>
                <td>
                  {Math.floor(track.duration_ms / 60000)}:
                  {((track.duration_ms % 60000) / 1000)
                    .toFixed(0)
                    .padStart(2, '0')}
                </td>
                <td className="table-lg">{track.artists[0].name}</td>
                <td className="table-lg">
                  {getTimeAgo(track.album.release_date)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <ul className="tracks-list">
        {tracks.map(item => {
          if (!item.track) return null
          const {track} = item
          return (
            <li
              key={track.id}
              className="track-item"
              onClick={() => handleTrackSelect(track)}
            >
              <div className="track-name-artist">
                {' '}
                <p className="track-name">{track.name}</p>{' '}
                <p className="track-artist">{track.artists[0].name}</p>{' '}
              </div>{' '}
              <p className="duration">
                {' '}
                {Math.floor(track.duration_ms / 60000)}:{' '}
                {((track.duration_ms % 60000) / 1000)
                  .toFixed(0)
                  .padStart(2, '0')}{' '}
              </p>{' '}
            </li>
          )
        })}{' '}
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
    <div className="playlist-container">
      <>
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
                  src={playlistData.images[0].url}
                  alt="playlist"
                  className="player-img"
                />
                <div className="player-title-artist">
                  <p className="player-title">{selectedTrack.name}</p>
                  <p className="player-artist">
                    {selectedTrack.artists[0].name}
                  </p>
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
      </>
    </div>
  )
}

export default PlaylistDetails
