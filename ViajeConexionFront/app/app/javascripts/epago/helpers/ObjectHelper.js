export default class ObjectHelper{
    
    static isObject(value) {
		return (typeof value === 'object') && !Array.isArray(value);
	}
    static emptyFunction(){
		
	}
    static mix(source,overwriter){
        var destination = {};
		for ( var attrName in source) {
			var sourceValue = source[attrName];
			var destValue = destination[attrName];
			if (ObjectHelper.isObject(sourceValue) && destValue) {
				var finalDestValue = ObjectHelper.mix(destValue, sourceValue);
				destination[attrName] = finalDestValue;
			} else {
				if(sourceValue){
					destination[attrName] = sourceValue;
				}
				
			}
        }
        
		for ( var attrName in overwriter) {
			var sourceValue = overwriter[attrName];
			var destValue = destination[attrName];
			if (ObjectHelper.isObject(sourceValue) && destValue) {
				var finalDestValue = ObjectHelper.mix(destValue, sourceValue);
				destination[attrName] = finalDestValue;
			} else {
				if(sourceValue){
					destination[attrName] = sourceValue;
				}
				
			}
		}
		return destination;
    }
}