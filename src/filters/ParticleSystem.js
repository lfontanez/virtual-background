/**
 * @file ParticleSystem.js
 * @description Particle system for fire/flame effects
 * @author Your Name
 * @license MIT
 */

export class Particle {
  /**
   * Creates a new particle
   * @param {number} x - Initial x position
   * @param {number} y - Initial y position
   * @param {number} vx - Initial x velocity
   * @param {number} vy - Initial y velocity
   * @param {number} age - Current age of particle
   * @param {number} maxAge - Maximum age of particle
   * @param {number} opacity - Current opacity (0-1)
   * @param {number} size - Particle size
   * @param {number} hue - Particle color hue (0-50)
   */
  constructor(x, y, vx, vy, age, maxAge, opacity, size, hue) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.age = age;
    this.maxAge = maxAge;
    this.opacity = opacity;
    this.size = size;
    this.hue = hue;
  }

  /**
   * Updates particle position and properties
   * @param {number} dt - Delta time in seconds
   */
  update(dt) {
    // Update position
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Apply gravity
    this.vy += 50 * dt;

    // Update age and opacity
    this.age += dt;
    this.opacity = 1 - (this.age / this.maxAge);

    // Update size (shrink over time)
    this.size *= (1 - 0.5 * dt);

    // Update hue (cool down from yellow to red)
    this.hue = Math.max(0, this.hue - 20 * dt);
  }
}

export class ParticleSystem {
  /**
   * Creates a new particle system
   * @param {Object} emissionPoint - Emission point {x, y}
   * @param {Object} config - Configuration object
   */
  constructor(emissionPoint, config = {}) {
    this.emissionPoint = emissionPoint;
    this.config = {
      emissionRate: config.emissionRate || 50, // particles per second
      particleLifetime: config.particleLifetime || 2.0, // seconds
      velocityRange: config.velocityRange || { x: 50, y: -200 },
      particleSizeRange: config.particleSizeRange || [5, 15],
      gravity: config.gravity || 100,
      maxParticles: config.maxParticles || 500,
      ...config
    };

    this.particles = [];
    this.pool = [];
    this.accumulator = 0;
  }

  /**
   * Spawns a new particle
   * @param {number} emissionRate - Particle emission rate
   */
  spawnParticle() {
    let particle;
    if (this.pool.length > 0) {
      particle = this.pool.pop();
    } else {
      particle = new Particle(0, 0, 0, 0, 0, 0, 1, 0, 0);
    }

    // Reset particle properties
    particle.x = this.emissionPoint.x + (Math.random() - 0.5) * 20;
    particle.y = this.emissionPoint.y;
    particle.vx = (Math.random() - 0.5) * this.config.velocityRange.x;
    particle.vy = this.config.velocityRange.y * (0.5 + Math.random() * 0.5);
    particle.age = 0;
    particle.maxAge = this.config.particleLifetime * (0.8 + Math.random() * 0.4);
    particle.opacity = 1;
    particle.size = Math.random() * (this.config.particleSizeRange[1] - this.config.particleSizeRange[0]) + this.config.particleSizeRange[0];
    particle.hue = 50; // Start with yellow

    this.particles.push(particle);
  }

  /**
   * Updates the particle system
   * @param {number} dt - Delta time in seconds
   */
  update(dt) {
    // Emit particles
    this.accumulator += dt * this.config.emissionRate;
    while (this.accumulator >= 1) {
      this.spawnParticle();
      this.accumulator -= 1;
    }

    // Update particles in reverse order for efficient removal
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.update(dt);

      // Remove dead particles (optimized: directly swap with last element)
      if (particle.age >= particle.maxAge || particle.opacity <= 0) {
        const lastParticle = this.particles.pop();
        if (i < this.particles.length) {
          this.particles[i] = lastParticle;
        }
        this.pool.push(particle);
      }
    }

    // Strictly enforce max particles limit
    if (this.particles.length > this.config.maxParticles) {
      const excess = this.particles.length - this.config.maxParticles;
      for (let i = 0; i < excess; i++) {
        const particle = this.particles.pop();
        this.pool.push(particle);
      }
    }
  }

  /**
   * Renders the particle system
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   */
  render(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const particle of this.particles) {
      ctx.save();
      ctx.globalAlpha = particle.opacity;

      // Create gradient based on hue
      const gradient = ctx.createRadialGradient(
        particle.x, particle.y, 0,
        particle.x, particle.y, particle.size
      );
      
      if (particle.hue > 30) {
        gradient.addColorStop(0, `hsla(${particle.hue}, 100%, 50%, ${particle.opacity})`);
        gradient.addColorStop(1, `hsla(${particle.hue - 10}, 100%, 50%, 0)`);
      } else {
        gradient.addColorStop(0, `hsla(${particle.hue}, 100%, 60%, ${particle.opacity})`);
        gradient.addColorStop(1, `hsla(${particle.hue - 20}, 100%, 40%, 0)`);
      }

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }
}
