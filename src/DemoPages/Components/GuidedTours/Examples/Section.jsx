import styled from 'styled-components';
import { styleProps } from './settings';

export default styled.section.withConfig(styleProps('center', 'align'))`
  padding: 1em;
  text-align: ${(props) => (props.center ? 'center' : props.align ? props.align : 'left')};
`;
