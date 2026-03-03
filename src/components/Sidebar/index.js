import {useState} from 'react'
import Cookies from 'js-cookie'
import {withRouter, Link} from 'react-router-dom'
import {GiHamburgerMenu} from 'react-icons/gi'
import {IoMdLogOut} from 'react-icons/io'
import './index.css'

const Sidebar = props => {
  const [showMenu, setShowMenu] = useState(false)

  const toggleMenu = () => {
    setShowMenu(prev => !prev)
  }

  const onClickLogout = () => {
    Cookies.remove('jwt_token')
    const {history} = props
    history.replace('/login')
  }

  return (
    <div className={`sidebar ${showMenu ? 'active' : ''}`}>
      <Link to="/">
        <img
          src="https://res.cloudinary.com/doqujnci2/image/upload/v1770722537/music_ysy7gf.png"
          alt="website logo"
          className="logo"
        />
      </Link>

      <div className="icons">
        <GiHamburgerMenu
          size={24}
          className="hamburger-icon"
          onClick={toggleMenu}
          color="#9B9B9B"
        />

        <button
          type="button"
          className="logout-container"
          onClick={onClickLogout}
        >
          <IoMdLogOut size={36} className="logout-icon" color="#9B9B9B" />
          <p className="logout-text">Logout</p>
        </button>
      </div>
    </div>
  )
}

export default withRouter(Sidebar)
