export class Inventory {
 private items=new Map<string,number>();
 count(id:string):number{return this.items.get(id)??0;}
 add(id:string,quantity=1):void{this.validate(id,quantity);this.items.set(id,this.count(id)+quantity);}
 consume(id:string,quantity=1):boolean{this.validate(id,quantity);const current=this.count(id);if(current<quantity)return false;if(current===quantity)this.items.delete(id);else this.items.set(id,current-quantity);return true;}
 clear():void{this.items.clear();}
 entries():ReadonlyArray<readonly [string,number]>{return Array.from(this.items.entries());}
 private validate(id:string,quantity:number):void{if(!id.trim()||!Number.isSafeInteger(quantity)||quantity<1)throw new RangeError('Invalid inventory item or quantity');}
}
