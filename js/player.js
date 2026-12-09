window.Tidepool = window.Tidepool || {};

window.Tidepool.Player = class Player {
  constructor(x, y) {
    this.width = 66;
    this.height = 54;
    this.speed = 238;
    this.facing = 1;
    this.animationTime = 0;
    this.reset(x, y);
  }

  reset(x, groundY) {
    this.x = x;
    this.y = groundY;
    this.groundY = groundY;
    this.velocityX = 0;
    this.velocityY = 0;
    this.grounded = true;
    this.facing = 1;
    this.animationTime = 0;
  }

  stop() {
    this.velocityX = 0;
    this.velocityY = 0;
    this.y = this.groundY;
    this.grounded = true;
  }

  jump() {
    if (!this.grounded) {
      return;
    }

    this.velocityY = -515;
    this.grounded = false;
  }

  update(deltaSeconds, input, level) {
    const direction = Number(input.right) - Number(input.left);
    if (direction !== 0) {
      this.facing = direction;
    }

    const targetVelocity = direction * this.speed;
    const acceleration = direction === 0
      ? (this.grounded ? 1800 : 420)
      : (this.grounded ? 1650 : 1000);
    const velocityDifference = targetVelocity - this.velocityX;
    this.velocityX += Math.sign(velocityDifference)
      * Math.min(Math.abs(velocityDifference), acceleration * deltaSeconds);

    if (direction === 0 && Math.abs(this.velocityX) < 3) {
      this.velocityX = 0;
    }

    const halfWidth = this.width / 2;
    this.x += this.velocityX * deltaSeconds;
    if (this.x < halfWidth) {
      this.x = halfWidth;
      this.velocityX = Math.max(0, this.velocityX);
    } else if (this.x > level.width - halfWidth) {
      this.x = level.width - halfWidth;
      this.velocityX = Math.min(0, this.velocityX);
    }

    this.velocityY += 1450 * deltaSeconds;
    this.y += this.velocityY * deltaSeconds;
    if (this.y >= level.groundY) {
      this.y = level.groundY;
      this.velocityY = 0;
      this.grounded = true;
    }

    if (this.y - this.height < 0) {
      this.y = this.height;
      this.velocityY = Math.max(0, this.velocityY);
    }

    this.groundY = level.groundY;
    this.animationTime += deltaSeconds * (this.grounded ? 1 : 0.45);
  }

  draw(context, timeSeconds = 0) {
    const movement = Math.min(Math.abs(this.velocityX) / this.speed, 1);
    const walking = this.grounded && movement > 0.06;
    const stride = walking ? Math.sin(this.animationTime * 12) * 5 : 0;
    const altitude = Math.max(0, this.groundY - this.y);
    const shadowScale = Math.max(0.52, 1 - altitude / 230);
    const bodyBob = this.grounded
      ? (walking ? Math.abs(Math.sin(this.animationTime * 12)) * 1.8 : Math.sin(timeSeconds * 2.2) * 1.1)
      : 0;

    context.save();
    context.globalAlpha = Math.max(0.12, 0.28 - altitude / 400);
    context.fillStyle = "#143d3c";
    context.beginPath();
    context.ellipse(
      this.x,
      this.groundY + 3,
      20 * shadowScale,
      5 * shadowScale,
      0,
      0,
      Math.PI * 2
    );
    context.fill();
    context.restore();

    context.save();
    context.translate(this.x, this.y + bodyBob);
    context.scale(this.facing, 1);

    context.save();
    context.rotate(Math.sin(timeSeconds * 3 + this.animationTime) * 0.08);
    context.fillStyle = "#397d70";
    context.strokeStyle = "#285e5a";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(-13, -17);
    context.bezierCurveTo(-22, -21, -32, -19, -31, -12);
    context.bezierCurveTo(-30, -7, -22, -8, -15, -10);
    context.closePath();
    context.fill();
    context.stroke();
    context.restore();

    context.fillStyle = "#407f71";
    context.beginPath();
    context.ellipse(-7 + stride, -3, 8, 4, -0.12, 0, Math.PI * 2);
    context.ellipse(8 - stride, -3, 8, 4, 0.12, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#559987";
    context.beginPath();
    context.ellipse(-15, -19, 6, 9, -0.48 - stride * 0.015, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#67a88f";
    context.strokeStyle = "#397d70";
    context.lineWidth = 1.6;
    context.beginPath();
    context.moveTo(-18, -9);
    context.bezierCurveTo(-24, -18, -20, -35, -10, -43);
    context.bezierCurveTo(-3, -50, 11, -47, 19, -39);
    context.bezierCurveTo(27, -31, 24, -17, 18, -8);
    context.bezierCurveTo(10, -1, -8, 0, -18, -9);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "#e9d39f";
    context.beginPath();
    context.ellipse(1, -15, 11, 14, -0.08, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#d6b87d";
    context.beginPath();
    context.ellipse(-9, -33, 9, 10, -0.5, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#ae9161";
    context.lineWidth = 1;
    context.beginPath();
    context.arc(-9, -33, 6.5, Math.PI * 1.08, Math.PI * 1.92);
    context.stroke();
    context.beginPath();
    context.moveTo(-9, -42);
    context.lineTo(-9, -24);
    context.stroke();

    context.fillStyle = "#79b49a";
    context.beginPath();
    context.arc(5, -42, 4.5, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#78b99a";
    context.beginPath();
    context.ellipse(8, -35, 14, 14, 0.08, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#397d70";
    context.lineWidth = 1.4;
    context.stroke();

    context.fillStyle = "#ead6aa";
    context.beginPath();
    context.ellipse(17, -29, 6.5, 4.8, 0.1, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#163d3e";
    context.beginPath();
    context.arc(13, -37, 1.8, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#fff4d8";
    context.beginPath();
    context.arc(13.6, -37.7, 0.65, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#c98578";
    context.beginPath();
    context.arc(17, -27, 1.5, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#244f50";
    context.beginPath();
    context.ellipse(22, -30, 2.2, 1.6, 0, 0, Math.PI * 2);
    context.fill();

    context.restore();
  }
};
