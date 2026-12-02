import { Cartesian3, ConstantPositionProperty, Entity } from "cesium"
import { useCallback, useContext, useState } from "preact/hooks"
import { PositionFld } from "./fields/position-fld"
import { ViewerContext } from "../app"

type PositionEditorProps = {
    entity: Entity
}
export function PositionEditor({entity}: PositionEditorProps) {

    const viewer = useContext(ViewerContext);

    const handleFlyTo = useCallback(() => {
        entity && viewer?.flyTo(entity, {duration: 1});
    }, [viewer, entity]);

    const [positionTick, setPositionTick] = useState<number>(0);

    const handlePositionChanged = useCallback(() => {
        setPositionTick(tick => tick + 1);
    }, []);

    const handleFldChange = useCallback((val: Cartesian3) => {
        if (entity.position && entity.position.isConstant) {
            (entity.position as ConstantPositionProperty).setValue(val);
        } else if (entity.model || entity.tileset) {
            entity.position = new ConstantPositionProperty(val);
        }
        handlePositionChanged();
    }, [entity, handlePositionChanged]);

    return (
        <div class={'entity-position'} key={`position-${entity.id}`}>
            <h4><span>Position</span> <button onClick={handleFlyTo} class={'fly-to-button'}>Flyto</button></h4>
            <PositionFld key={'editor-position-fld'} entity={entity} onChange={handleFldChange} />
            {false &&
            <button key={`position-unset-${entity.id}-${positionTick}`} 
                onClick={() => {entity.position = undefined; console.log(entity); handlePositionChanged();}}>Reset position to empty</button>
            }
            {/* 
            <button key={`position-zero-${entity.id}-${positionTick}`} 
                onClick={() => {entity.position = new ConstantPositionProperty(Cartesian3.fromDegrees(0.0, 0.0, 0.0)); handlePositionChanged();}}>Set to 0</button> 
            */}
        </div>
    );
}
