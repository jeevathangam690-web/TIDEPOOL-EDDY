window.Tidepool = window.Tidepool || {};

function getBodyBounds(body) {
  return {
    left: body.x - body.width / 2,
    right: body.x + body.width / 2,
    top: body.y - body.height,
    bottom: body.y
  };
}

function overlaps(first, second) {
  return first.left < second.x + second.width
    && first.right > second.x
    && first.top < second.y + second.height
    && first.bottom > second.y;
}

function approach(current, target, amount) {
  if (current < target) {
    return Math.min(current + amount, target);
  }
  return Math.max(current - amount, target);
}

function applyGravity(body, gravity, deltaSeconds) {
  body.velocityY += gravity * deltaSeconds;
}

function resolveHorizontalCollisions(body, colliders, previousX) {
  const movement = body.x - previousX;
  if (movement === 0) {
    return;
  }

  const halfWidth = body.width / 2;
  const previousLeft = previousX - halfWidth;
  const previousRight = previousX + halfWidth;

  for (const collider of colliders) {
    let bounds = getBodyBounds(body);
    if (bounds.bottom <= collider.y || bounds.top >= collider.y + collider.height) {
      continue;
    }

    const crossedRightSide = movement > 0
      && previousRight <= collider.x
      && bounds.right > collider.x;
    const crossedLeftSide = movement < 0
      && previousLeft >= collider.x + collider.width
      && bounds.left < collider.x + collider.width;

    if (crossedRightSide || (movement > 0 && overlaps(bounds, collider))) {
      body.x = collider.x - halfWidth;
      body.velocityX = 0;
    } else if (crossedLeftSide || (movement < 0 && overlaps(bounds, collider))) {
      body.x = collider.x + collider.width + halfWidth;
      body.velocityX = 0;
    }
  }
}

function resolveVerticalCollisions(body, colliders, previousY, oneWayPlatforms = []) {
  const previousTop = previousY - body.height;
  const previousBottom = previousY;
  let bounds = getBodyBounds(body);

  for (const collider of colliders) {
    const overlapsHorizontally = bounds.right > collider.x
      && bounds.left < collider.x + collider.width;
    if (!overlapsHorizontally) {
      continue;
    }

    const crossedTop = body.velocityY >= 0
      && previousBottom <= collider.y
      && bounds.bottom >= collider.y;
    const crossedBottom = !oneWayPlatforms.includes(collider)
      && body.velocityY < 0
      && previousTop >= collider.y + collider.height
      && bounds.top <= collider.y + collider.height;

    if (crossedTop) {
      body.y = collider.y;
      body.velocityY = 0;
      body.grounded = true;
      body.groundY = collider.y;
      bounds = getBodyBounds(body);
    } else if (crossedBottom) {
      body.y = collider.y + collider.height + body.height;
      body.velocityY = 0;
      bounds = getBodyBounds(body);
    }
  }
}

function constrainToWorld(body, bounds) {
  const halfWidth = body.width / 2;
  const minX = bounds.left + halfWidth;
  const maxX = bounds.right - halfWidth;

  if (body.x < minX) {
    body.x = minX;
    body.velocityX = Math.max(0, body.velocityX);
  } else if (body.x > maxX) {
    body.x = maxX;
    body.velocityX = Math.min(0, body.velocityX);
  }

  if (body.y - body.height < bounds.top) {
    body.y = bounds.top + body.height;
    body.velocityY = Math.max(0, body.velocityY);
  }

  if (body.y > bounds.bottom) {
    body.y = bounds.bottom;
    body.velocityY = 0;
    body.grounded = true;
    body.groundY = bounds.bottom;
  }
}

function moveAndCollide(body, deltaSeconds, level) {
  const colliders = level.colliders;
  const horizontalColliders = Array.isArray(level.obstacles)
    ? level.obstacles
    : colliders;
  const wasGrounded = body.grounded;
  const previousX = body.x;
  const previousY = body.y;

  body.grounded = false;
  body.groundY = level.groundY;
  if (!wasGrounded) {
    applyGravity(body, level.gravity, deltaSeconds);
  }

  body.x += body.velocityX * deltaSeconds;
  resolveHorizontalCollisions(body, horizontalColliders, previousX);
  constrainToWorld(body, level.bounds);

  body.y += body.velocityY * deltaSeconds;
  resolveVerticalCollisions(body, colliders, previousY, level.platforms);
  constrainToWorld(body, level.bounds);
}

window.Tidepool.Physics = {
  getBodyBounds,
  overlaps,
  approach,
  applyGravity,
  resolveHorizontalCollisions,
  resolveVerticalCollisions,
  constrainToWorld,
  moveAndCollide
};
