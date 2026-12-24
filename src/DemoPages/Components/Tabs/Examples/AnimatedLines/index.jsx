import React, { Fragment } from 'react';
import { CSSTransition, TransitionGroup } from '../../../../../utils/TransitionWrapper';
import Tabs from '../../../../../components/ResponsiveTabs';

import { Row, Col, Card, Container } from 'reactstrap';

import dummyData from '../dummyData';

export default class AnimatedLinesTabsExample extends React.Component {
  constructor(props) {
    super(props);

    this.toggle = this.toggle.bind(this);
    this.state = {
      activeTab: '1',
      showMore: true,
      transform: true,
      showInkBar: true,
      items: this.getSimpleTabs(),
      selectedTabKey: 0,
      transformWidth: 400,
    };
  }

  toggle(tab) {
    if (this.state.activeTab !== tab) {
      this.setState({
        activeTab: tab,
      });
    }
  }

  getSimpleTabs = () =>
    dummyData.map(({ name, biography }, index) => ({
      key: index,
      title: name,
      getContent: () => biography,
    }));

  render() {
    return (
      <Fragment>
        <TransitionGroup>
          <CSSTransition
            component="div"
            classNames="TabsAnimation"
            appear={true}
            timeout={0}
            enter={false}
            exit={false}
          >
            <Container fluid>
              <Row>
                <Col md="12">
                  <Card className="mb-3 card-tabs card-tabs-animated">
                    <Tabs
                      tabsWrapperClass="card-header"
                      items={this.state.items}
                      selectedTabKey={this.state.selectedTabKey}
                    />
                  </Card>
                  <Card className="mb-3 card-tabs text-white card-border" color="focus">
                    <Tabs
                      tabsWrapperClass="card-header"
                      items={this.state.items}
                      selectedTabKey={this.state.selectedTabKey}
                    />
                  </Card>
                  <Card className="mb-3 card-tabs">
                    <Tabs
                      tabsWrapperClass="card-header"
                      items={this.state.items}
                      selectedTabKey={this.state.selectedTabKey}
                    />
                  </Card>
                  <div className="mb-3">
                    <Tabs
                      tabsWrapperClass="body-tabs"
                      items={this.state.items}
                      selectedTabKey={this.state.selectedTabKey}
                    />
                  </div>
                </Col>
              </Row>
            </Container>
          </CSSTransition>
        </TransitionGroup>
      </Fragment>
    );
  }
}
