import './index.css'
import {IoMdArrowBack} from 'react-icons/io'
import {useHistory} from 'react-router-dom'
import Sidebar from '../Sidebar'

const NotFound = () => {
  const history = useHistory()

  const handleBack = () => {
    history.goBack()
  }

  return (
    <div className="notfound-container">
      <div className="sidebar-responsive">
        <Sidebar />
      </div>
      <div className="notfound-content">
        <button type="button" className="back-btn" onClick={handleBack}>
          <IoMdArrowBack className="back-icon" />
          Back
        </button>

        <div className="failure-container">
          <h1 className="gradient-text">404</h1>
          <p className="pageNotFound-p">Page Not Found</p>
        </div>
      </div>
    </div>
  )
}

export default NotFound
