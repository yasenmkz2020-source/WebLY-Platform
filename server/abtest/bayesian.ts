/**
 * Bayesian Statistics Engine for A/B Testing
 * Uses Beta distribution for conversion rates (Binary data).
 */

import { ABVariant } from '../../abTypes';

// Gamma function approximation (Lanczos)
function logGamma(x: number): number {
    let p = [
        0.99999999999980993, 676.5203681218851, -1259.1392167224028,
        771.32342877765313, -176.61502916214059, 12.507343278686905,
        -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
    ];
    let g = 7;
    if (x < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * x)) - logGamma(1 - x);
    x -= 1;
    let a = p[0];
    let t = x + g + 0.5;
    for (let i = 1; i < p.length; i++) {
        a += p[i] / (x + i);
    }
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

function betaPdf(x: number, alpha: number, beta: number): number {
    return Math.exp(logGamma(alpha + beta) - logGamma(alpha) - logGamma(beta) + (alpha - 1) * Math.log(x) + (beta - 1) * Math.log(1 - x));
}

// Monte Carlo simulation to calculate probability to win
// Since closed form for >2 variants is complex, we sample from the posterior Beta distributions.
export class BayesianEngine {
    private static SIMULATION_SAMPLES = 10000;

    /**
     * Calculate Stats for a list of variants.
     * Assumes Prior Alpha=1, Beta=1 (Uniform)
     */
    static calculateStats(variants: ABVariant[]): ABVariant[] {
        // 1. Calculate basic rates and intervals
        const updatedVariants = variants.map(v => {
            const alpha = 1 + v.conversions;
            const beta = 1 + (v.visitors - v.conversions);

            // Mean of Beta
            const conversionRate = alpha / (alpha + beta);

            // Credible Interval (Approximation via Normal for speed, or Beta Quantile)
            // For large N, Normal approx is fine. For small N, we should strictly use Beta quantiles.
            // Using variance of Beta: var = (a*b) / ((a+b)^2 * (a+b+1))
            const variance = (alpha * beta) / (Math.pow(alpha + beta, 2) * (alpha + beta + 1));
            const stdDev = Math.sqrt(variance);

            return {
                ...v,
                conversionRate: conversionRate,
                credibleIntervalLO: Math.max(0, conversionRate - 1.96 * stdDev),
                credibleIntervalHI: Math.min(1, conversionRate + 1.96 * stdDev)
            };
        });

        // 2. Calculate Probability to Win (Monte Carlo)
        const samples: number[][] = updatedVariants.map(v => {
            const alpha = 1 + v.conversions;
            const beta = 1 + (v.visitors - v.conversions);
            const variantSamples = [];
            for (let i = 0; i < this.SIMULATION_SAMPLES; i++) {
                variantSamples.push(this.sampleBeta(alpha, beta));
            }
            return variantSamples;
        });

        const wins = new Array(updatedVariants.length).fill(0);

        for (let i = 0; i < this.SIMULATION_SAMPLES; i++) {
            let maxVal = -1;
            let winnerIndex = -1;
            for (let j = 0; j < updatedVariants.length; j++) {
                if (samples[j][i] > maxVal) {
                    maxVal = samples[j][i];
                    winnerIndex = j;
                }
            }
            if (winnerIndex !== -1) wins[winnerIndex]++;
        }

        updatedVariants.forEach((v, idx) => {
            v.probabilityToWin = wins[idx] / this.SIMULATION_SAMPLES;

            // Thompson Sampling Weight (Matches Prob to Win)
            // In a bandit setting, we would set allocated traffic = prob to win.
            v.currentProbability = Math.max(0.01, v.probabilityToWin); // Ensure non-zero exploration
        });

        // Normalize weights if using Thompson
        const totalProb = updatedVariants.reduce((sum, v) => sum + v.currentProbability, 0);
        updatedVariants.forEach(v => v.currentProbability /= totalProb);

        return updatedVariants;
    }

    /**
     * Generate a random number from Beta(alpha, beta)
     * Using Marsaglia/Tsang gamma generator method would be ideal, 
     * but for JS simulation, simple rejection or standard libraries are used. 
     * Approximation using Normal for large alpha/beta or inverse transform for small is acceptable.
     * Here, implementing a quick Gamma sampling approximation.
     */
    private static sampleBeta(alpha: number, beta: number): number {
        const x = this.sampleGamma(alpha, 1);
        const y = this.sampleGamma(beta, 1);
        return x / (x + y);
    }

    // Marsaglia and Tsang's method for sampling Gamma(k, theta)
    private static sampleGamma(k: number, theta: number): number {
        if (k < 1) {
            return this.sampleGamma(1 + k, theta) * Math.pow(Math.random(), 1 / k);
        }

        const d = k - 1 / 3;
        const c = 1 / Math.sqrt(9 * d);
        let v, x, u;

        while (true) {
            do {
                x = this.randn();
                v = 1 + c * x;
            } while (v <= 0);

            v = v * v * v;
            u = Math.random();

            if (u < 1 - 0.0331 * x * x * x * x) return d * v * theta;
            if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v * theta;
        }
    }

    // Box-Muller transform for standard normal
    private static randn(): number {
        let u = 0, v = 0;
        while (u === 0) u = Math.random(); //Converting [0,1) to (0,1)
        while (v === 0) v = Math.random();
        return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    }
}
