import {LIST_CONFIG} from './config.js';

const scale = LIST_CONFIG.scoreScale;
const factor = 10 ** scale;

const computeCurveParams = () => {
	const {mainEnd, extendedEnd, maxScore, mainEndScore, extendedEndScore} = LIST_CONFIG;

	if(extendedEnd <= 1)
		return {exponent: 1, coeff: 0};

	const mainSpan = Math.max(1, mainEnd - 1);
	const extSpan = Math.max(1, extendedEnd - 1);

	if(mainEnd <= 1 || mainEnd >= extendedEnd || mainEndScore <= extendedEndScore) {
		const exponent = 0.6;
		const coeff = (maxScore - extendedEndScore) / Math.pow(extSpan, exponent);

		return {exponent, coeff};
	}

	const dropMain = Math.max(0.01, maxScore - mainEndScore);
	const dropExt = Math.max(dropMain + 0.01, maxScore - extendedEndScore);
	const rawExponent = Math.log(dropExt / dropMain) / Math.log(extSpan / mainSpan);
	const exponent = Math.max(0.15, Math.min(2.5, rawExponent));

	const coeff = rawExponent === exponent
		? dropMain / Math.pow(mainSpan, exponent)
		: dropExt / Math.pow(extSpan, exponent);

	return {exponent, coeff};
}

export const score = (rank, percent, minPercent) => {
	if(LIST_CONFIG.extendedEnd < 1 || rank < 1 || rank > LIST_CONFIG.extendedEnd) return 0;
	if(rank > LIST_CONFIG.mainEnd && percent < 100) return 0;
	if(rank <= LIST_CONFIG.mainEnd && percent < minPercent) return 0;

	const {exponent, coeff} = computeCurveParams();
	const rawFull = LIST_CONFIG.maxScore - coeff * Math.pow(Math.max(0, rank - 1), exponent);
	const fullScore = Math.max(0, rawFull);

	if(percent >= 100)
		return Math.max(round(fullScore), 0);

	return Math.max(round((fullScore * percent) / 100), 0);
}

export const round = num => Math.round((num + Number.EPSILON) * factor) / factor;