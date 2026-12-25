import React, { Fragment } from 'react';
import { Row, Col, Card, CardBody, CardTitle, InputGroup } from 'reactstrap';

import { InputMask } from '@react-input/mask';

import { faCalendarAlt, faPhone } from '@fortawesome/free-solid-svg-icons';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

/**
 * Phone number with a fixed country code. The code can be left out or typed
 * along with the number: each of its characters is a place of the mask, and
 * `track` adds the ones that were not typed.
 */
export const PhoneMask = ({ code, mask, ...props }) => {
  const places = [...code].map((_, i) => String.fromCharCode(97 + i)); // a, b, c, …
  const replacement = { _: /\d/ };
  places.forEach((place, i) => {
    replacement[place] = new RegExp(`[${code[i]}]`);
  });

  const track = ({ inputType, value, data, selectionStart, selectionEnd }) => {
    if (selectionStart >= code.length) return true;
    const numberFollows = selectionEnd < value.length;
    // The code stays whole while there is a number behind it
    if (numberFollows && selectionEnd < code.length) return false;

    const missing = code.slice(selectionStart);
    if (inputType !== 'insert') return numberFollows ? missing : true;
    const typed = data.replace(/[^+\d]/g, '');
    return missing.startsWith(typed) || typed.startsWith(missing) ? typed : missing + typed;
  };

  // Keep the cursor behind the code, where digits can be added
  const onSelect = ({ target }) => {
    const { value, selectionStart, selectionEnd } = target;
    if (value.length > code.length && selectionEnd < code.length && selectionStart === selectionEnd)
      target.setSelectionRange(code.length, code.length);
  };

  return (
    <InputMask
      mask={`${places.join('')} ${mask}`}
      replacement={replacement}
      track={track}
      onSelect={onSelect}
      {...props}
    />
  );
};

class FormInputMaskExample extends React.Component {
  // `_` placeholders accept a single digit; literal characters stay as typed.
  replacement = { _: /\d/ };

  state = {
    value: '',
    mask: '____-____-____-____',
  };

  onChange = (event) => {
    const value = event.target.value;
    // American Express cards (starting 34/37) use a 4-6-5 grouping.
    const mask = /^3[47]/.test(value) ? '____-______-_____' : '____-____-____-____';
    this.setState({ mask, value });
  };

  render() {
    return (
      <Fragment>
        <Row>
          <Col md="6">
            <Card className="main-card mb-3">
              <CardBody>
                <CardTitle>Phone Numbers</CardTitle>
                <InputGroup className="mb-3">
                  <div className="input-group-text">
                    <FontAwesomeIcon icon={faPhone} />
                  </div>
                  <PhoneMask className="form-control" code="+49" mask="__ ___ __" />
                </InputGroup>
                <InputGroup>
                  <div className="input-group-text">
                    <FontAwesomeIcon icon={faPhone} />
                  </div>
                  <PhoneMask className="form-control" code="+7" mask="(___) ___-__-__" />
                </InputGroup>
              </CardBody>
            </Card>
          </Col>
          <Col md="6">
            <Card className="main-card mb-3">
              <CardBody>
                <CardTitle>Dates</CardTitle>
                <InputGroup className="mb-3">
                  <div className="input-group-text">
                    <FontAwesomeIcon icon={faCalendarAlt} />
                  </div>
                  <InputMask
                    className="form-control"
                    mask="__-__-____"
                    replacement={this.replacement}
                    defaultValue="27-10-2018"
                  />
                </InputGroup>
                <InputGroup>
                  <div className="input-group-text">
                    <FontAwesomeIcon icon={faCalendarAlt} />
                  </div>
                  <InputMask
                    className="form-control"
                    mask="__/__/____"
                    replacement={this.replacement}
                    placeholder="Enter birthdate"
                  />
                </InputGroup>
              </CardBody>
            </Card>
          </Col>
          <Col md="6">
            <Card className="main-card mb-3">
              <CardBody>
                <CardTitle>Credit Card</CardTitle>
                <InputGroup>
                  <div className="input-group-text">@</div>
                  <InputMask
                    className="form-control"
                    mask={this.state.mask}
                    replacement={this.replacement}
                    value={this.state.value}
                    onChange={this.onChange}
                  />
                </InputGroup>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Fragment>
    );
  }
}

export default FormInputMaskExample;
