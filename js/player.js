window.Tidepool = window.Tidepool || {};

window.Tidepool.Player = class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 13;
  };

  draw(context) {
    const glow = context.createRadialGradient(
      this.x,
      this.y,
      this.radius * 0.3,
      this.x,
      this.y,
      this.radius * 2.2
    );
    glow.addColorStop(0, "rgb(221 244 190 / 38%)");
    glow.addColorStop(1, "rgb(221 244 190 / 0%)");

    context.fillStyle = glow;
    context.beginPath();
    context.arc(this.x, this.y, this.radius * 2.2, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#d9edbd";
    context.beginPath();
    context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#f4d18c";
    context.beginPath();
    context.arc(this.x + 4, this.y - 4, 3, 0, Math.PI * 2);
    context.fill();
  }
}
