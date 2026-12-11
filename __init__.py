"""SEEDRAAI Graphite nodes and frontend."""

from functools import partial

from comfy import samplers

from .compatibility import LazySwitch, Seed, Integer, DualClockSampler
from .dataset import DatasetInput
from .finish import CameraFinish, SaveWithoutMetadata, SensorGrain
from .lora import OptionalLoRALoader

NODE_CLASS_MAPPINGS = {
    "SEEDRAAI_LazySwitch": LazySwitch,
    "SEEDRAAI_Seed": Seed,
    "SEEDRAAI_Integer": Integer,
    "SEEDRAAI_DualClockSampler": DualClockSampler,
    "SEEDRAAI_CameraFinish": CameraFinish,
    "SEEDRAAI_SensorGrain": SensorGrain,
    "SEEDRAAI_SaveWithoutMetadata": SaveWithoutMetadata,
    "SEEDRAAI_DatasetInput": DatasetInput,
    "SEEDRAAI_OptionalLoRALoader": OptionalLoRALoader,
}
NODE_DISPLAY_NAME_MAPPINGS = {
    "SEEDRAAI_LazySwitch": "SEEDRAAI · Lazy Switch",
    "SEEDRAAI_Seed": "SEEDRAAI · Seed",
    "SEEDRAAI_Integer": "SEEDRAAI · Integer",
    "SEEDRAAI_DualClockSampler": "SEEDRAAI · H3 Dual-Clock Sampler",
    "SEEDRAAI_CameraFinish": "SEEDRAAI · Camera Finish",
    "SEEDRAAI_SensorGrain": "SEEDRAAI · Sensor Grain",
    "SEEDRAAI_SaveWithoutMetadata": "SEEDRAAI · Save Without Metadata",
    "SEEDRAAI_DatasetInput": "SEEDRAAI · Dataset Input",
    "SEEDRAAI_OptionalLoRALoader": "SEEDRAAI · Optional LoRA Loader",
}
WEB_DIRECTORY = "./web"

# Keep existing KSampler settings usable with just this extension installed.
if "beta57" not in samplers.SCHEDULER_HANDLERS:
    samplers.SCHEDULER_HANDLERS["beta57"] = samplers.SchedulerHandler(
        partial(samplers.beta_scheduler, alpha=0.5, beta=0.7)
    )
if "beta57" not in samplers.SCHEDULER_NAMES:
    samplers.SCHEDULER_NAMES.append("beta57")
