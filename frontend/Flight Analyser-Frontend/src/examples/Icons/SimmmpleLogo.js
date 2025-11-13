/*!

=========================================================
* Vision UI Free React - v1.0.0
=========================================================

* Product Page: https://www.creative-tim.com/product/vision-ui-free-react
* Copyright 2021 Creative Tim (https://www.creative-tim.com/)
* Licensed under MIT (https://github.com/creativetimofficial/vision-ui-free-react/blob/master LICENSE.md)

* Design and Coded by Simmmple & Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/

// prop-types is a library for typechecking of props
import PropTypes from "prop-types";

function SimmmpleLogo({ size }) {
  const iconSrc =
    "data:image/x-icon;base64,AAABAAEAEBACAAAAAACwAAAAFgAAACgAAAAQAAAAIAAAAAEAAQAAAAAAQAAAAAAAAAAAAAAAAgAAAAAAAADSfC8A////AP//AACAAAAAgAAAAIAAAACAAAAAgAAAAIAAAACAAAAAgAAAAIAAAACAAAAAgAAAAIAAAACAAAAAgAAAAIAAAAD//wAA+/MAAPPjAADj4wAAw+MAAIHDAAD4wwAA/AcAAP4DAAD+AwAA/AcAAOADAACAAwAAgSEAAP+4AAD//AAA";

  return (
    <img
      src={iconSrc}
      alt="Logo"
      width={size}
      height={size}
      style={{ borderRadius: "4px" }}
    />
  );
}

// Default props
SimmmpleLogo.defaultProps = {
  size: "20px",
};

// Typechecking props
SimmmpleLogo.propTypes = {
  size: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

export default SimmmpleLogo;
