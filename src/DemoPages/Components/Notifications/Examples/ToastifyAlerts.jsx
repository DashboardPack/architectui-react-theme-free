import React, { Component, Fragment } from 'react';
import { createPortal } from 'react-dom';
import { CSSTransition, TransitionGroup } from '../../../../utils/TransitionWrapper';
import { Row, Col, Card, CardBody, Button, CardTitle, CardFooter } from 'reactstrap';

import { ToastContainer, toast, Bounce, Slide, Flip, Zoom } from 'react-toastify';

import 'react-toastify/dist/ReactToastify.css';

const flags = [
  {
    id: 'disableAutoClose',
    label: 'Disable auto-close',
  },
  {
    id: 'hideProgressBar',
    label: 'Hide progress bar(less fanciness!)',
  },
  {
    id: 'newestOnTop',
    label: 'Newest on top*',
  },
  {
    id: 'closeOnClick',
    label: 'Close on click',
  },
  {
    id: 'pauseOnHover',
    label: 'Pause delay on hover',
  },
  {
    id: 'pauseOnFocusLoss',
    label: 'Pause toast when the window loses focus',
  },
  {
    id: 'rtl',
    label: 'Right to left layout*',
  },
  {
    id: 'draggable',
    label: 'Allow to drag and close the toast',
  },
];

const transitions = {
  bounce: Bounce,
  slide: Slide,
  zoom: Zoom,
  flip: Flip,
};

const Checkbox = ({ label, onChange, id, checked }) => (
  <div className="form-check">
    <input
      id={id}
      className="form-check-input"
      type="checkbox"
      name={id}
      checked={checked}
      onChange={onChange}
    />
    <label className="form-check-label" htmlFor={id}>
      {label}
    </label>
  </div>
);

const Radio = ({ options, name, onChange, checked = false }) => {
  if (!options || typeof options !== 'object') {
    return null;
  }

  return Object.keys(options).map((k) => {
    const option = options[k];

    return (
      <div className="form-check" key={`${name}-${option}`}>
        <input
          className="form-check-input"
          id={option}
          type="radio"
          name={name}
          value={option}
          checked={option === checked}
          onChange={onChange}
        />
        <label className="form-check-label" htmlFor={option}>
          {option}
        </label>
      </div>
    );
  });
};

const types = ['default', 'success', 'error', 'info', 'warning'];

const defaultState = {
  position: 'top-right',
  autoClose: 5000,
  hideProgressBar: false,
  newestOnTop: false,
  closeOnClick: true,
  pauseOnHover: true,
  pauseOnFocusLoss: true,
  draggable: true,
  rtl: false,
  transition: 'bounce',
  type: 'success',
  disableAutoClose: false,
};

// The template already has a toast container in src/Layout/AppMain. This page
// adds its own, with an id, so that the options below apply to its toasts only.
const CONTAINER_ID = 'toastify-configurator';

class ToastifyAlerts extends Component {
  state = defaultState;

  handleReset = () => this.setState(defaultState);

  clearAll = () => toast.dismiss();

  showToast = () =>
    toast(
      this.state.type === 'default'
        ? 'This is the default toaster notification box!'
        : 'This is a toaster screen notification with dummy color, position and extra texts!',
      { type: this.state.type, containerId: CONTAINER_ID }
    );

  handleAutoCloseDelay = (e) =>
    this.setState({
      autoClose: e.target.value > 0 ? parseInt(e.target.value, 10) : 1,
    });

  handleRadioOrSelect = (e) =>
    this.setState({
      [e.target.name]: e.target.value,
    });

  toggleCheckbox = (e) =>
    this.setState({
      [e.target.name]: !this.state[e.target.name],
    });

  renderFlags() {
    return flags.map(({ id, label }) => (
      <div key={id}>
        <Checkbox
          id={id}
          className="form-check-input"
          label={label}
          onChange={this.toggleCheckbox}
          checked={this.state[id]}
        />
      </div>
    ));
  }

  render() {
    return (
      <Fragment>
        <TransitionGroup>
          <CSSTransition
            component="div"
            classNames="TabsAnimation"
            appear={true}
            timeout={1500}
            enter={false}
            exit={false}
          >
            <Row>
              <Col md="12">
                <Card className="main-card mb-3">
                  <CardBody>
                    <CardTitle>Toastify Configurator</CardTitle>
                    <Row>
                      <Col md="2">
                        <div>
                          <h5>Color States</h5>
                          <div>
                            <Radio
                              options={types}
                              name="type"
                              checked={this.state.type}
                              onChange={this.handleRadioOrSelect}
                            />
                          </div>
                        </div>
                      </Col>
                      <Col md="4">
                        <h5>Options</h5>
                        <div>{this.renderFlags()}</div>
                      </Col>
                      <Col md="3">
                        <div>
                          <h5>Animation</h5>
                          <div>
                            <div className="">
                              <label htmlFor="transition">Transition</label>
                              <select
                                name="transition"
                                id="transition"
                                className="form-control"
                                onChange={this.handleRadioOrSelect}
                                value={this.state.transition}
                              >
                                {Object.keys(transitions).map((k) => (
                                  <option key={k} value={k}>
                                    {k}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="">
                              <label htmlFor="autoClose">Delay</label>
                              <input
                                type="number"
                                name="autoClose"
                                className="form-control"
                                id="autoClose"
                                value={this.state.autoClose}
                                onChange={this.handleAutoCloseDelay}
                                disabled={this.state.disableAutoClose}
                              />
                            </div>
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                  <CardFooter>
                    <div>
                      <Button
                        size="sm"
                        className="text-danger"
                        onClick={this.clearAll}
                        color="link"
                      >
                        Clear All
                      </Button>
                      <Button
                        size="sm"
                        className="text-primary"
                        onClick={this.handleReset}
                        color="link"
                      >
                        Reset
                      </Button>
                    </div>
                    <div className="ms-auto">
                      <Button size="lg" color="success" onClick={this.showToast}>
                        Show Toast
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              </Col>
            </Row>
          </CSSTransition>
        </TransitionGroup>
        {createPortal(
          <ToastContainer
            containerId={CONTAINER_ID}
            position={this.state.position}
            autoClose={this.state.disableAutoClose ? false : this.state.autoClose}
            hideProgressBar={this.state.hideProgressBar}
            newestOnTop={this.state.newestOnTop}
            closeOnClick={this.state.closeOnClick}
            pauseOnHover={this.state.pauseOnHover}
            pauseOnFocusLoss={this.state.pauseOnFocusLoss}
            rtl={this.state.rtl}
            draggable={this.state.draggable}
            transition={transitions[this.state.transition]}
          />,
          document.body
        )}
      </Fragment>
    );
  }
}

export default ToastifyAlerts;
