import {Component} from 'react'
import Cookies from 'js-cookie'
import {Redirect} from 'react-router-dom'
import './index.css'

class Login extends Component {
  state = {username: '', password: '', errorMsg: '', showError: false}

  onSubmitSuccess = jwtToken => {
    Cookies.set('jwt_token', jwtToken, {expires: 30})
    const {history} = this.props
    history.replace('/')
  }

  onSubmitFailure = errorMsg => {
    this.setState({errorMsg, showError: true})
  }

  onChangeUsername = event => {
    this.setState({username: event.target.value})
  }

  onChangePassword = event => {
    this.setState({password: event.target.value})
  }

  submitForm = async event => {
    event.preventDefault()
    const {username, password} = this.state

    const userDetails = {username, password}
    const url = 'https://apis.ccbp.in/login'
    const options = {
      method: 'POST',
      body: JSON.stringify(userDetails),
    }

    const response = await fetch(url, options)
    const data = await response.json()

    if (response.ok === true) {
      this.onSubmitSuccess(data.jwt_token)
    } else {
      this.onSubmitFailure(data.error_msg)
    }
  }

  render() {
    const jwtToken = Cookies.get('jwt_token')
    const {username, password, errorMsg, showError} = this.state

    if (jwtToken !== undefined) {
      return <Redirect to="/" />
    }

    return (
      <div className="Login-container">
        <div className="form-background-container">
          <div className="form-container">
            <div className="form-logo-container">
              <div>
                <img
                  src="https://res.cloudinary.com/doqujnci2/image/upload/v1770722537/music_ysy7gf.png"
                  alt=""
                />
              </div>
              <h1 className="form-heading">Spotify Remix</h1>
            </div>
            <div className="form-input-container">
              <form className="login-form" onSubmit={this.submitForm}>
                <label htmlFor="username">USER NAME</label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={this.onChangeUsername}
                />
                <label htmlFor="password">PASSWORD</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={this.onChangePassword}
                />
                <button type="submit" className="login-button">
                  LOGIN
                </button>
                {showError && <p className="error-msg">*{errorMsg}</p>}
              </form>
            </div>
          </div>
        </div>
      </div>
    )
  }
}

export default Login
