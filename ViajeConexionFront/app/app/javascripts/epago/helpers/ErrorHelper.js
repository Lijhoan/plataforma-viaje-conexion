import EpagoMessageType from "../types/EpagoMessageType";

export default class ErrorHelper {

	static getErrorMessage(code) {
		return new EpagoMessageType(code, code);
	}

}